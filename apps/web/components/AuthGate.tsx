'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const AUTH_REQUIRED = process.env.NEXT_PUBLIC_AUTH_REQUIRED === 'true';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!AUTH_REQUIRED || loading) return;
    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, token, router, pathname]);

  if (!AUTH_REQUIRED) {
    return <>{children}</>;
  }

  if (loading || !token) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-stone-500">
        校验登录状态…
      </div>
    );
  }

  return <>{children}</>;
}
