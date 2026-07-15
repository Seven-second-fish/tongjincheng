import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { registerReplyRoutes } from '../src/routes/reply.js';
import { AppError } from '../src/errors.js';
import { freshAuthHeader } from './helpers.js';

describe('reply routes', () => {
  let authHeaders: Record<string, string>;

  beforeEach(async () => {
    authHeaders = await freshAuthHeader('reply@test.local');
  });

  it('AC-004-02 rejects empty partnerMessage', async () => {
    const app = Fastify();
    await registerReplyRoutes(app);
    app.setErrorHandler((error, _req, reply) => {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({
          code: error.code,
          message: error.message,
          data: null,
        });
      }
      throw error;
    });

    const res = await app.inject({
      method: 'POST',
      url: '/api/reply',
      headers: authHeaders,
      payload: { partnerMessage: '' },
    });
    expect(res.statusCode).toBe(400);
  });
});
