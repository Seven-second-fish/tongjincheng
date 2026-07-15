import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerChatRoutes } from '../src/routes/chat.js';
import { registerReplyRoutes } from '../src/routes/reply.js';
import { clearSessions } from '../src/session/store.js';
import { AppError } from '../src/errors.js';
import { freshAuthHeader } from './helpers.js';

describe('REQ-007 situation + structured', () => {
  let authHeaders: Record<string, string>;

  beforeEach(async () => {
    clearSessions();
    authHeaders = await freshAuthHeader('sit@test.local');
  });

  it('AC-007-01/04 chat returns structured with situation', async () => {
    const app = Fastify();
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

    const res = await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: authHeaders,
      payload: {
        message: '她对我忽冷忽热，喜不喜欢我？',
        situation: { stage: '暧昧', goal: '判断去留', notes: '认识两周' },
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.code).toBe(0);
    expect(body.data.structured.conclusion).toBeTruthy();
    expect(body.data.reply).toContain(body.data.structured.conclusion);
    expect(body.data.structured.nextAction).toBeTruthy();
  });

  it('AC-007-02/05 reply accepts reviewContext + style', async () => {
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
      payload: {
        partnerMessage: '在吗',
        situation: { stage: '暧昧', goal: '找回主动权' },
        reviewContext: {
          summary: '对方敷衍',
          issues: ['追问过密'],
          partnerSignals: '礼貌敷衍',
          suggestions: ['减少追问'],
        },
        style: 'cool',
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.data.replies.length).toBeGreaterThanOrEqual(2);
  });
});
