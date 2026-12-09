import 'dotenv/config';
import { ConstantsService } from './services/constants.service';

globalThis.constants = ConstantsService;

async function bootstrap() {
  const [{ App }, { database }] = await Promise.all([
    import('./app.js'),
    import('./config/database/db.js'),
  ]);

  const PORT = Number(process.env.PORT) || 3000;
  const HOST = process.env.HOST || '0.0.0.0';

  const server = new App();

  await database.connect();
  await server.listen(PORT, HOST);

  const shutdown = async (signal: string) => {
    server.app.log.info(`Received ${signal}. Closing server gracefully...`);
    await server.app.close();
    await database.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch(console.error);