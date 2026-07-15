import type {
  ApiResponse,
  AuthResponse,
  CaseSituation,
  ChatResponse,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  ReplyRequest,
  ReplyResponse,
  ReviewResponse,
} from '@tongjincheng/shared';
import { getStoredToken } from './token';

async function parseApi<T>(res: Response): Promise<T> {
  const body = (await res.json()) as ApiResponse<T>;
  if (!res.ok || body.code !== 0) {
    throw new Error(typeof body.message === 'string' ? body.message : '请求失败');
  }
  return body.data as T;
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = getStoredToken();
  return {
    ...(extra ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function postRegister(body: RegisterRequest) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseApi<AuthResponse>(res);
}

export async function postLogin(body: LoginRequest) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseApi<AuthResponse>(res);
}

export async function fetchMe(token: string) {
  const res = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseApi<MeResponse>(res);
}

export async function postChat(
  sessionId: string | null,
  message: string,
  situation?: CaseSituation | null,
) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ sessionId, message, situation: situation ?? null }),
  });
  return parseApi<ChatResponse>(res);
}

export async function postReview(file: File, situation?: CaseSituation | null) {
  const form = new FormData();
  if (situation) {
    form.append('situation', JSON.stringify(situation));
  }
  form.append('image', file);
  const res = await fetch('/api/review', {
    method: 'POST',
    headers: authHeaders(),
    body: form,
  });
  return parseApi<ReviewResponse>(res);
}

export async function postReply(body: Omit<ReplyRequest, 'sessionId'>) {
  const res = await fetch('/api/reply', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });
  return parseApi<ReplyResponse>(res);
}
