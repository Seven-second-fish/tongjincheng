import type { FastifyInstance } from 'fastify';
import type { LoginRequest, RegisterRequest, WechatLoginRequest } from '@tongjincheng/shared';
import { AppError, ok } from '../errors.js';
import { signToken } from '../auth/jwt.js';
import {
  authenticate,
  createUser,
  findById,
  findOrCreateByOpenid,
  toPublic,
} from '../auth/store.js';
import { requireAuth } from '../auth/plugin.js';
import { codeToOpenid } from '../auth/wechat.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post<{ Body: RegisterRequest }>('/api/auth/register', async (request, reply) => {
    const { email, password, displayName } = request.body ?? ({} as RegisterRequest);

    if (!email?.trim() || !EMAIL_RE.test(email.trim())) {
      throw new AppError('VALIDATION_ERROR', '请输入有效邮箱', 400);
    }
    if (!password || password.length < 6) {
      throw new AppError('VALIDATION_ERROR', '密码至少 6 位', 400);
    }

    try {
      const user = createUser({ email, password, displayName });
      const token = await signToken({ sub: user.id, email: user.email });
      return reply.send(ok({ token, user }));
    } catch (err) {
      if (err instanceof Error && err.message === 'CONFLICT') {
        throw new AppError('CONFLICT', '该邮箱已注册', 409);
      }
      throw err;
    }
  });

  app.post<{ Body: LoginRequest }>('/api/auth/login', async (request, reply) => {
    const { email, password } = request.body ?? ({} as LoginRequest);

    if (!email?.trim() || !password) {
      throw new AppError('VALIDATION_ERROR', '请输入邮箱和密码', 400);
    }

    const user = authenticate(email, password);
    if (!user) {
      throw new AppError('UNAUTHORIZED', '邮箱或密码错误', 401);
    }

    const token = await signToken({ sub: user.id, email: user.email });
    return reply.send(ok({ token, user }));
  });

  app.post<{ Body: WechatLoginRequest }>('/api/auth/wechat', async (request, reply) => {
    const { code } = request.body ?? ({} as WechatLoginRequest);
    const session = await codeToOpenid(code ?? '');
    const user = findOrCreateByOpenid(session.openid);
    const token = await signToken({ sub: user.id, email: user.email });
    return reply.send(ok({ token, user }));
  });

  app.get('/api/auth/me', { preHandler: requireAuth }, async (request, reply) => {
    const user = request.user!;
    const stored = findById(user.id);
    return reply.send(ok({ user: stored ? toPublic(stored) : user }));
  });
}
