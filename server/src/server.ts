import 'dotenv/config';
import { App } from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const server = new App();

server.listen(PORT, HOST);

const shutdown = async (signal: string) => {
  server.app.log.info(`Received ${signal}. Closing server gracefully...`);
  await server.app.close();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
