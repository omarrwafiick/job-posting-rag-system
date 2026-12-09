import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: ['./src/models/documentChunks.model.ts', './src/models/permissions.model.ts'],
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
