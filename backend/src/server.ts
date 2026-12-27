import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { seedDatabase } from './scripts/seed.js';

async function startServer() {
  await connectDatabase();

  // Seed initial events/settings idempotently if needed
  await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Server] SINVERSE DOOMSDAY API running on http://localhost:${env.port}`);
    console.log(`[Docs] Swagger UI available at http://localhost:${env.port}/api/docs`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Server] ${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
