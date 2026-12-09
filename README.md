# Job Postings Knowledge Assistant — Retrieval-Augmented Generation (RAG) — API Server

A Node.js API server for a React client that answers questions about online job posts. It retrieves relevant records from a PostgreSQL/pgvector knowledge base and uses a LangGraph agent to produce responses. Scheduled ingestion jobs collect and index new records through Bright Data.

## Architecture

The API and ingestion scheduler run in the same Fastify process. PostgreSQL with the pgvector extension is the persistent store. Ollama provides both local language-model inference and embedding generation, eliminating the need for external LLM API providers.

> [!NOTE]
> **Design Choice — Local AI Inference:** Both chat generation and embedding generation run locally through Ollama. The chat model handles reasoning, tool selection, and response generation, while `nomic-embed-text` converts documents and queries into vectors for semantic retrieval. This removes external LLM API dependencies and usage costs while making inference performance dependent on available local hardware.

> [!NOTE]
> **Design Choice — Public & Minimalist by Design:** This application intentionally operates without user accounts or user-level authentication. It is built as a minimalist, public read-only knowledge assistant over public job-posting data, so omitting user login introduces no user-data exposure or security risk. Short-lived, route-scoped HTTP-only session tokens are still used to protect API endpoints against abuse, and full user authentication can be layered in later if private or multi-user capabilities are needed.

> [!NOTE]
> **Design Choice — Scheduled Scraping Over Request-Time Ingestion:** Data ingestion is handled through scheduled cron jobs rather than scraping synchronously when a user sends a query. Request-time scraping would introduce significant latency and negatively impact the user experience, while implementing a fully asynchronous ingestion pipeline would add unnecessary architectural complexity for the project's current requirements. Cron jobs provide a simple, predictable way to keep the knowledge base updated independently of user requests, while leaving room to adopt a more advanced event-driven or asynchronous ingestion pipeline as the system grows.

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
                                                  │      Ollama LLM         │
                                                  └────────────┬────────────┘
                                                               │ retrieval tool
                                                               ▼
                                                  ┌─────────────────────────┐
                                                  │ Ollama query embedding  │
                                                  │     nomic-embed-text    │
                                                  └────────────┬────────────┘
                                                               ▼
                                                  ┌─────────────────────────┐
                                                  │ PostgreSQL + pgvector   │
                                                  │ cosine similarity search│
                                                  └────────────┬────────────┘
                                                               │ retrieved context
                                                               └──────► Agent response

  Scheduled ingestion (same server process; daily cron jobs)
  ┌─────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
  │ node-cron scheduler │───►│ Bright Data datasets│───►│ Extract and split    │
  └─────────────────────┘    └──────────────────────┘    │ records into chunks │
                                                        └──────────┬───────────┘
                                                                   │
                                                                   ▼
                                                Ollama embeddings ──► pgvector

  Local AI infrastructure (Docker Compose)
  ┌──────────────────────────┐
  │ Ollama :11434            │
  │ Chat model + embeddings  │
  └──────────────────────────┘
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

> **Authentication note:** `/auth` is public and issues a JWT to any caller. `/chat` verifies JWTs only when `JWT_SECRET` is configured, so the public token endpoint does not establish user identity or provide meaningful access control. Add a real authentication/authorization flow before using this as a private service.

## Data ingestion

The ingestion workflow calls Bright Data, extracts text and metadata, splits content into chunks, generates embeddings through Ollama, and stores the chunks in PostgreSQL.

The server schedules these jobs daily:

| Schedule | Ingestion |
|---|---|
| 02:00 | Jobs by keyword |
| 03:00 | Profiles by name |
| 04:00 | Companies by URL |
| 05:00 | Posts by company URL |
| 06:00 | Profiles by URL |

Times use the server's local timezone. PostgreSQL advisory locks prevent the same scheduled task from running concurrently across server instances.

## Run locally

Requirements: Node.js 22+, npm, Docker Compose, Ollama (if running outside Docker), and credentials for Bright Data.

### 1. Start PostgreSQL and Ollama

From the repository root:

```bash
docker compose up -d postgres ollama
```

### 2. Download the required Ollama models

If Ollama is running inside Docker:

```bash
docker exec -it ollama ollama pull qwen2.5:0.5b
docker exec -it ollama ollama pull nomic-embed-text
```

Verify:

```bash
docker exec -it ollama ollama list
```

The chat model and embedding model serve different purposes:

- `qwen2.5:0.5b`: Chat generation, reasoning, and agent tool calling.
- `nomic-embed-text`: Document and query embedding generation.

The selected chat model can be changed through the `OLLAMA_CHAT_MODEL` environment variable.

### 3. Configure the server

```bash
cd server
cp .env.example .env
```

Set the following variables in `server/.env`:

```env
DATABASE_URL=your_postgresql_connection_string
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=qwen2.5:0.5b
OLLAMA_EMBEDDING_MODEL=nomic-embed-text
BRIGHTDATA_API_KEY=your_brightdata_api_key
JWT_SECRET=your_jwt_secret
```

If the Node.js API also runs inside Docker Compose, use:

```env
OLLAMA_BASE_URL=http://ollama:11434
```

### 4. Install dependencies and start the API

```bash
npm ci
npm run dev
```

The server listens on `0.0.0.0:3000` by default. `npm run build` compiles TypeScript to `dist/`; `npm start` starts the compiled server.

The Docker Compose configuration provides PostgreSQL and Ollama as separate services with persistent volumes for database records and downloaded models.

## Configuration

| Variable | Purpose |
|---|---|
| `HOST`, `PORT` | Bind address and port (`0.0.0.0`, `3000` by default) |
| `API_PREFIX`, `API_VERSION` | API path prefix (`/api`, `v1` by default) |
| `DATABASE_URL` | PostgreSQL connection string |
| `OLLAMA_BASE_URL` | Ollama API address (`http://localhost:11434` locally) |
| `OLLAMA_CHAT_MODEL` | Chat and agent model (`qwen2.5:0.5b` by default in this setup) |
| `OLLAMA_EMBEDDING_MODEL` | Embedding model (`nomic-embed-text`) |
| `BRIGHTDATA_API_KEY` | Scheduled LinkedIn data ingestion |
| `JWT_SECRET` | Secret used to sign tokens issued by `/auth` |
| `JWT_ALGORITHM` | JWT signing algorithm: `HS256`, `HS384`, or `HS512` (defaults to `HS512`) |
| `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_EXPIRES_IN` | JWT metadata and expiration settings |
| `CORS_ORIGIN` | Allowed production client origins; comma-separated |
| `TRUSTED_PROXY_IPS` | Comma-separated trusted proxy IP addresses/CIDRs; unset means forwarded IP headers are not trusted |
| `NODE_ENV`, `LOG_LEVEL` | Runtime mode and log verbosity |

The Compose file accepts `POSTGRES_ADMIN_USER`, `DB_NAME`, and `DB_PORT` for PostgreSQL. The database password is supplied through the Compose secret `postgres_password`. The API itself connects using `DATABASE_URL`.

## Database schema

On startup, the server enables the PostgreSQL `vector` extension. It does **not** create the `document_chunks` table automatically.

Create the table and cosine HNSW index before running ingestion or chat retrieval:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS document_chunks (
    id serial PRIMARY KEY,
    content text NOT NULL,
    metadata jsonb NOT NULL,
    embedding vector(768) NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS embedding_cosine_idx
    ON document_chunks USING hnsw (embedding vector_cosine_ops);
```

The schema uses 768 dimensions, matching the output of `nomic-embed-text`. The same embedding model must be used for both document ingestion and query embedding generation. Changing the embedding model or its vector dimensions requires re-embedding existing records and updating the database schema.

## Runtime behavior

- The API applies a global limit of 100 requests per minute, plus limits of 5 `/auth` and 20 `/chat` requests per minute per client IP, and a 1 MiB request-body limit. Rate-limit counters are in memory per server instance; use a shared store if deploying multiple API instances.
- Fastify trusts forwarded client-IP headers only from `TRUSTED_PROXY_IPS`. Set this to the actual proxy addresses/CIDRs when running behind a trusted reverse proxy.
- Production CORS uses `CORS_ORIGIN`; outside production, the server permits any origin.
- `SIGINT` and `SIGTERM` close the Fastify server and PostgreSQL pool gracefully.
- The health endpoint reports process liveness; it does not verify Ollama model availability or database query readiness.
- Ollama inference runs on the available CPU/GPU resources. Model size, quantization, and hardware affect response latency and tool-calling reliability.