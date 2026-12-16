import http from 'http';
import app from './src/app.js';
import { env } from './src/config/environment.js';
import { connectDatabase } from './src/config/database.js';
import { createInventoryMonitor } from './src/workers/inventory-monitor.js';

const server = http.createServer(app);
let monitor;

async function bootstrap() {
  try {
    await connectDatabase();
    const connection = process.env.REDIS_HOST ? {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined
    } : undefined;
    monitor = createInventoryMonitor({ connection });
    app.set('deviceEvents', monitor.events);

    server.listen(env.PORT, () => {
      console.log(`Servidor NOC Base escuchando en el puerto ${env.PORT} (${env.NODE_ENV})`);
      console.log(`API Base: http://localhost:${env.PORT}/api`);
    });
  } catch (error) {
    console.error('[ERROR] Error critico al arrancar el servidor:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  server.close(async () => {
    await monitor?.close?.();
    console.log('Servidor HTTP cerrado.');
    process.exit(0);
  });
});

bootstrap();
