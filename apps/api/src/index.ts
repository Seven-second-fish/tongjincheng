import './config/env.js';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { registerAuthPlugin } from './auth/plugin.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerChatRoutes } from './routes/chat.js';
import { registerReviewRoutes } from './routes/review.js';
import { registerReplyRoutes } from './routes/reply.js';
import { AppError } from './errors.js';

const port = Number(process.env.API_PORT ?? 3001);

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } });
await registerAuthPlugin(app);

app.get('/health', async () => ({ status: 'ok' }));

await registerAuthRoutes(app);
await registerChatRoutes(app);
await registerReviewRoutes(app);
await registerReplyRoutes(app);

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      code: error.code,
      message: error.message,
      data: null,
    });
  }
  app.log.error(error);
  return reply.status(500).send({
    code: 'INTERNAL_ERROR',
    message: '服务器内部错误',
    data: null,
  });
});

await app.listen({ port, host: '0.0.0.0' });
console.log(`API listening on http://localhost:${port}`);
