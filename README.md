# Knowledge Assistant — Retrieval-Augmented Generation (RAG) — API Server

A Node.js API server for a React client that answers questions about LinkedIn profiles, companies, jobs, and posts. It retrieves relevant records from a PostgreSQL/pgvector knowledge base and uses a LangGraph agent to produce responses. Scheduled ingestion jobs collect and index new records through Bright Data.

## Architecture

The API and ingestion scheduler run in the same Fastify process. PostgreSQL with the pgvector extension is the persistent store; OpenAI and Anthropic provide embedding and language-model services.

```text
                         ┌──────────────────────────┐
                         │   React client (browser) │
                         └────────────┬─────────────┘
                                      │ HTTP / JSON (CORS-controlled)
                                      ▼
                         ┌──────────────────────────┐
                         │     Fastify API server   │
                         │        Node.js :3000     │
                         └───────┬───────────┬──────┘
                                 │           │
               ┌─────────────────┘           └──────────────────┐
               │                                                 │
               ▼                                                 ▼
   ┌────────────────────────┐                     ┌────────────────────────┐
   │ POST /api/v1/auth      │                     │ POST /api/v1/chat      │
   │ Issues an app JWT      │                     │ Validates { query }    │
   └────────────────────────┘                     └────────────┬───────────┘
                                                              │
                                                              ▼
                                                ┌─────────────────────────┐
                                                │ LangGraph research agent│
                                                │     Anthropic Claude    │
                                                └────────────┬────────────┘
                                                             │ retrieval tool
                                                             ▼
                                                ┌─────────────────────────┐
                                                │ OpenAI query embedding │
                                                └────────────┬────────────┘
                                                             ▼
                                                ┌─────────────────────────┐
                                                │ PostgreSQL + pgvector   │
                                                │ cosine similarity search│
                                                └────────────┬────────────┘
                                                             │ retrieved context
                                                             └───────► Agent response

   Scheduled ingestion (same server process; daily cron jobs)
   ┌─────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
   │ node-cron scheduler │───►│ Bright Data datasets│───►│ Extract and split    │
   └─────────────────────┘    └──────────────────────┘    │ records into chunks │
                                                          └──────────┬───────────┘
                                                                     │
                                                                     ▼
                                                  OpenAI embeddings ──► pgvector
```

The API exposes `/health` for a basic liveness response. Fastify also configures Helmet, CORS, request rate limiting, load-pressure handling, request validation, and structured logging.

## API

The default API prefix is `/api/v1`; set `API_PREFIX` or `API_VERSION` to change it.

| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/health` | — | `{ "success": true, "data": { "status": "ok", "timestamp": "..." } }` |
| `POST` | `/api/v1/auth` | — | `{ "success": true, "data": { "token": "..." } }` |
| `POST` | `/api/v1/chat` | `{ "query": "..." }` | `{ "success": true, "data": "..." }` |

Example chat request:

```http
POST /api/v1/chat
Content-Type: application/json

{"query":"Find recent AI engineering roles in New York"}
```

The chat handler uses the LangGraph agent, which searches the indexed knowledge base before answering questions about people, companies, jobs, or posts. Retrieval returns up to five chunks above the configured similarity threshold.

> **Authentication note:** `/auth` is intended to issue a JWT, but `/chat` currently has no route-level JWT verification hook. Do not treat the issued token as access control for chat requests without adding and verifying that enforcement. Also, the current implementation derives both the JWT issuer and signing algorithm from `JWT_ISSUER`; review this configuration before relying on token issuance.

## Data ingestion

The ingestion workflow calls Bright Data, extracts text and metadata, splits content into chunks, generates embeddings, and stores the chunks in PostgreSQL. The server schedules these jobs daily:

| Schedule | Ingestion |
|---|---|
| 02:00 | Jobs by keyword |
| 03:00 | Profiles by name |
| 04:00 | Companies by URL |
| 05:00 | Posts by company URL |
| 06:00 | Profiles by URL |

Times use the server's local timezone. PostgreSQL advisory locks prevent the same scheduled task from running concurrently across server instances.

## Run locally

Requirements: Node.js 22+, npm, Docker Compose, and credentials for the model and data-provider APIs.

1. Start PostgreSQL with pgvector from the repository root:

   ```sh
   docker compose up -d postgres
   ```

2. Configure the server:

   ```sh
   cd server
   cp .env.example .env
   ```

   Set `DATABASE_URL`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `BRIGHTDATA_API_KEY`, and `JWT_SECRET` in `server/.env`. Set `CORS_ORIGIN` to the React app's origin (multiple origins can be comma-separated).

3. Ensure the vector table exists (see [Database schema](#database-schema)), then install dependencies and start the development server:

   ```sh
   npm ci
   npm run dev
   ```

The server listens on `0.0.0.0:3000` by default. `npm run build` compiles TypeScript to `dist/`; `npm start` starts the compiled server. The server Dockerfile builds and runs this API image, while the repository's Compose file currently defines PostgreSQL only.

## Configuration

| Variable | Purpose |
|---|---|
| `HOST`, `PORT` | Bind address and port (`0.0.0.0`, `3000` by default) |
| `API_PREFIX`, `API_VERSION` | API path prefix (`/api`, `v1` by default) |
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | Embeddings (`text-embedding-3-small`) |
| `ANTHROPIC_API_KEY` | Chat model (`claude-sonnet-4-5`) |
| `BRIGHTDATA_API_KEY` | Scheduled LinkedIn data ingestion |
| `JWT_SECRET` | Secret used to sign tokens issued by `/auth` |
| `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_EXPIRES_IN` | JWT metadata and expiration settings |
| `CORS_ORIGIN` | Allowed production client origins; comma-separated |
| `NODE_ENV`, `LOG_LEVEL` | Runtime mode and log verbosity |

The Compose file accepts `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_PORT` for PostgreSQL. Configure those in the Compose project environment if overriding its defaults; the API itself connects using `DATABASE_URL`.

## Database schema

On startup, the server enables the PostgreSQL `vector` extension. It does **not** create the `document_chunks` table automatically. Create the table and cosine HNSW index before running ingestion or chat retrieval:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS document_chunks (
  id serial PRIMARY KEY,
  content text NOT NULL,
  metadata jsonb NOT NULL,
  embedding vector(1536) NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS embedding_cosine_idx
  ON document_chunks USING hnsw (embedding vector_cosine_ops);
```

The schema matches the OpenAI `text-embedding-3-small` vector size configured by the server.

## Runtime behavior

- The API applies a global limit of 100 requests per minute and a 1 MiB request-body limit.
- Production CORS uses `CORS_ORIGIN`; outside production, the server permits any origin.
- `SIGINT` and `SIGTERM` close the Fastify server and PostgreSQL pool gracefully.
- The health endpoint reports process liveness; it does not verify model-provider availability or database query readiness.
