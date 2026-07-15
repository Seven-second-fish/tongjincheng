import { SignJWT, jwtVerify } from 'jose';
import { AppError } from '../errors.js';

export type JwtPayload = {
  sub: string;
  email: string;
};

function secretKey() {
  const secret = process.env.JWT_SECRET || 'dev-only-change-me-tongjincheng';
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ email: payload.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey());
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const sub = typeof payload.sub === 'string' ? payload.sub : '';
    const email = typeof payload.email === 'string' ? payload.email : '';
    if (!sub || !email) {
      throw new AppError('UNAUTHORIZED', '无效的登录凭证', 401);
    }
    return { sub, email };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('UNAUTHORIZED', '登录已过期或无效，请重新登录', 401);
  }
}
