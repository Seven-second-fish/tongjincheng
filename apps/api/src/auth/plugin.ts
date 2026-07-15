import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../errors.js';
import { verifyToken } from './jwt.js';
import { findById, toPublic } from './store.js';
import type { AuthUser } from '@tongjincheng/shared';

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

function extractBearer(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

async function attachUser(request: FastifyRequest): Promise<boolean> {
  const token = extractBearer(request);
  if (!token) return false;
  const payload = await verifyToken(token);
  const stored = findById(payload.sub);
  if (!stored) {
    throw new AppError('UNAUTHORIZED', '用户不存在或已失效', 401);
  }
  request.user = toPublic(stored);
  return true;
}

/** 始终要求登录（/api/auth/me 等） */
export async function requireAuth(request: FastifyRequest, _reply: FastifyReply) {
  const ok = await attachUser(request);
  if (!ok) {
    throw new AppError('UNAUTHORIZED', '请先登录', 401);
  }
}

/**
 * 业务接口用：AUTH_REQUIRED=true 时强制登录；
 * 否则无 token 也可访问（调试），有 token 则仍挂载 user。
 */
export async function optionalAuth(request: FastifyRequest, _reply: FastifyReply) {
  const ok = await attachUser(request);
  if (!ok && process.env.AUTH_REQUIRED === 'true') {
    throw new AppError('UNAUTHORIZED', '请先登录', 401);
  }
}

export async function registerAuthPlugin(app: FastifyInstance) {
  app.decorateRequest('user', undefined);
}
