import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { registerAuthRoutes } from '../src/routes/auth.js';
import { clearUsersForTest } from '../src/auth/store.js';
import { AppError } from '../src/errors.js';

describe('auth routes', () => {
  let app: ReturnType<typeof Fastify>;

  beforeEach(async () => {
    clearUsersForTest();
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

  it('AC-005-01 registers and returns token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'a@b.com', password: 'secret1', displayName: '阿大' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.code).toBe(0);
    expect(body.data.token).toBeTruthy();
    expect(body.data.user.email).toBe('a@b.com');
    expect(body.data.user.displayName).toBe('阿大');
  });

  it('AC-005-02 rejects duplicate email', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'a@b.com', password: 'secret1' },
    });
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'a@b.com', password: 'secret1' },
    });
    expect(res.statusCode).toBe(409);
    expect(res.json().code).toBe('CONFLICT');
  });

  it('AC-005-03 login success + me', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'c@d.com', password: 'secret1' },
    });
    const login = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'c@d.com', password: 'secret1' },
    });
    expect(login.statusCode).toBe(200);
    const token = login.json().data.token as string;

    const me = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(me.statusCode).toBe(200);
    expect(me.json().data.user.email).toBe('c@d.com');
  });

  it('AC-005-04 login failure', async () => {
    await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email: 'e@f.com', password: 'secret1' },
    });
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'e@f.com', password: 'wrong!!' },
    });
    expect(res.statusCode).toBe(401);
  });
});
