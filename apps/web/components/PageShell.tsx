'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';

type Props = {
  title: string;
  backHref?: string;
  children: ReactNode;
};

export function PageShell({ title, backHref = '/', children }: Props) {
  return (
    <main className="min-h-screen bg-brand-bg">
      <header className="sticky top-0 z-10 border-b border-stone-800 bg-stone-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <Link
            href={backHref}
            className="text-sm text-amber-500/90 transition hover:text-amber-400"
          >
            ← 返回
          </Link>
          <h1 className="font-medium text-stone-100">{title}</h1>
        </div>
      </header>
      {children}
    </main>
  );
}

export function SiteHeader() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="border-b border-stone-800 bg-stone-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
        <Link
          href="/"
          className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text font-bold text-transparent"
        >
          童锦程练爱助手
        </Link>
        <div className="flex items-center gap-3 text-xs text-stone-500 md:text-sm">
          <span className="hidden sm:inline">情商练习 · 有事问祖师爷</span>
          {!loading &&
            (user ? (
              <>
                <span className="max-w-[8rem] truncate text-stone-300" title={user.email}>
                  {user.displayName}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-amber-500/90 transition hover:text-amber-400"
                >
                  退出
                </button>
              </>
            ) : (
              <Link href="/login" className="text-amber-500/90 transition hover:text-amber-400">
                登录
              </Link>
            ))}
        </div>
      </div>
    </header>
  );
}
