'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { postLogin } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function LoginForm() {
  const { setSession } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await postLogin({ email, password });
      setSession(data.token, data.user);
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-4">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-stone-50">登录</h1>
          <p className="mt-1 text-sm text-stone-500">登录后可使用对话、截图复盘与回复建议</p>
        </div>
        {error && (
          <p className="rounded-lg border border-red-900/50 bg-red-950/40 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        <label className="block space-y-1 text-sm">
          <span className="text-stone-400">邮箱</span>
          <input
            className="input-field"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-stone-400">密码</span>
          <input
            className="input-field"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? '登录中…' : '登录'}
        </button>
        <p className="text-center text-sm text-stone-500">
          没有账号？{' '}
          <Link href="/register" className="text-amber-500 hover:text-amber-400">
            去注册
          </Link>
        </p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-bg text-stone-500">
          加载中…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
