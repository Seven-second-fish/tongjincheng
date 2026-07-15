'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { postRegister } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
  const { setSession } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await postRegister({
        email,
        password,
        displayName: displayName || null,
      });
      setSession(data.token, data.user);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-4">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-stone-50">注册</h1>
          <p className="mt-1 text-sm text-stone-500">创建账号后可保存身份并使用核心功能</p>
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
          <span className="text-stone-400">昵称（可选）</span>
          <input
            className="input-field"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="nickname"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-stone-400">密码（至少 6 位）</span>
          <input
            className="input-field"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? '注册中…' : '注册并登录'}
        </button>
        <p className="text-center text-sm text-stone-500">
          已有账号？{' '}
          <Link href="/login" className="text-amber-500 hover:text-amber-400">
            去登录
          </Link>
        </p>
      </form>
    </main>
  );
}
