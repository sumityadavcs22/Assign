/**
 * Startup Benefits API — HTTP entry.
 * Serves offerings (deals) and claims for startup founders and early-stage teams.
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerDealRoutes } from './routes/deals.js';
import { registerAuthRoutes } from './routes/auth.js';
import { initStore } from './store/schema.js';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Founder-Id'],
  });

  // ensure store is initialized (may load from MongoDB)
  await initStore();

  await registerAuthRoutes(app);
  await registerDealRoutes(app);

  // Health check
  app.get('/health', async (_, reply) => {
    return reply.send({ status: 'ok', service: 'startup-benefits-api' });
  });

  // Optional: ensure data exists (same path as store)
  const dataDir = join(__dirname, '..', 'data');
  const offeringsPath = join(dataDir, 'offerings.json');
  const { existsSync } = await import('fs');
  if (!existsSync(offeringsPath)) {
    app.log.warn('Data not found. Run: npm run seed');
  }

  return app;
}

const port = Number(process.env.PORT) || 3001;
const host = process.env.HOST || '0.0.0.0';

buildApp()
  .then(app => app.listen({ port, host }))
  .then(() => {
    console.log(`Startup Benefits API listening on http://${host}:${port}`);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
