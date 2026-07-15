import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { registerAuthRoutes } from '../src/routes/auth.js';
import { clearUsersForTest, findByOpenid } from '../src/auth/store.js';
import { AppError } from '../src/errors.js';

describe('wechat auth', () => {
  let app: ReturnType<typeof Fastify>;

  beforeEach(async () => {
    clearUsersForTest();
    delete process.env.WECHAT_APPID;
    delete process.env.WECHAT_SECRET;
    app = Fastify();
    await registerAuthRoutes(app);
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

  it('AC-006-01 mock login returns token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/wechat',
      payload: { code: 'dev:openid_abc' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.code).toBe(0);
    expect(body.data.token).toBeTruthy();
    expect(body.data.user.id).toBeTruthy();
    expect(findByOpenid('dev_openid_abc')).toBeTruthy();
  });

  it('AC-006-02 same openid reuses user', async () => {
    const a = await app.inject({
      method: 'POST',
      url: '/api/auth/wechat',
      payload: { code: 'dev:same_user' },
    });
    const b = await app.inject({
      method: 'POST',
      url: '/api/auth/wechat',
      payload: { code: 'dev:same_user' },
    });
    expect(a.json().data.user.id).toBe(b.json().data.user.id);
  });

  it('AC-006-03 rejects non-dev code without AppID', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/wechat',
      payload: { code: 'real-looking-code' },
    });
    expect(res.statusCode).toBe(401);
  });
});
