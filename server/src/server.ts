import 'dotenv/config';
import { App } from './app.js';
import { database } from './config/database/db.js';
import { ConstantsService } from './services/constants.service';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const server = new App();

function intializeGlobals(){
  globalThis.constants = ConstantsService;
}

intializeGlobals();

async function bootstrap() {
  await database.connect();
  await server.listen(PORT, HOST);
}

bootstrap();

const shutdown = async (signal: string) => {
  server.app.log.info(`Received ${signal}. Closing server gracefully...`);
  await server.app.close();
  await database.disconnect();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
