import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerChatRoutes } from '../src/routes/chat.js';
import { clearSessions } from '../src/session/store.js';
import { AppError } from '../src/errors.js';
import { freshAuthHeader } from './helpers.js';

describe('chat routes', () => {
  let app: ReturnType<typeof Fastify>;
  let authHeaders: Record<string, string>;

  beforeEach(async () => {
    clearSessions();
    authHeaders = await freshAuthHeader();
    app = Fastify();
    await app.register(cors);
    await registerChatRoutes(app);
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
  });

  it('AC-005-05 rejects unauthenticated chat when AUTH_REQUIRED', async () => {
    const prev = process.env.AUTH_REQUIRED;
    process.env.AUTH_REQUIRED = 'true';
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/api/chat',
        payload: { message: 'hi' },
      });
      expect(res.statusCode).toBe(401);
    } finally {
      process.env.AUTH_REQUIRED = prev;
    }
  });

  it('allows unauthenticated chat when AUTH_REQUIRED is off', async () => {
    const prev = process.env.AUTH_REQUIRED;
    process.env.AUTH_REQUIRED = 'false';
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/api/chat',
        payload: { message: '她对我忽冷忽热，喜不喜欢我？' },
      });
      expect(res.statusCode).toBe(200);
      expect(res.json().data.reply).toBeTruthy();
    } finally {
      process.env.AUTH_REQUIRED = prev;
    }
  });

  it('AC-002-02 rejects empty message', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: authHeaders,
      payload: { message: '   ' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().code).toBe('VALIDATION_ERROR');
  });

  it('AC-002-01 returns reply in demo mode', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: authHeaders,
      payload: { message: '她对我忽冷忽热，喜不喜欢我？' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.code).toBe(0);
    expect(body.data.reply).toMatch(/不喜欢/);
    expect(body.data.sessionId).toBeTruthy();
    expect(body.data.structured?.conclusion).toMatch(/不喜欢/);
  });
});