# AI Chat

A responsive React chat interface built with Vite, Tailwind CSS, and Axios.

## Run locally

1. Set `VITE_API_URL` to the API server's base URL (without the `/v1/api` suffix), for example:

   ```env
   VITE_API_URL=http://localhost:3000
   ```

2. Install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

The app requests a JWT from `POST /v1/api/auth` when it opens, then sends chat requests
to `POST /v1/api/chat` with the token in the `Authorization: Bearer <token>` header.
Chat request bodies contain `prompt` and `thread_id`.
Request status and failure details are logged to the browser console outside production.

Run `npm run build` and `npm run lint` to validate the app.

## Run with Docker

Build the production image with the API base URL:

```sh
docker build --build-arg VITE_API_URL=http://localhost:3000 -t ai-chat .
docker run --rm -p 8080:80 ai-chat
```

Open `http://localhost:8080`. `VITE_API_URL` is embedded into the frontend at build time.
