import type { Metadata } from 'next';
import { notoSans } from './fonts';
import { AuthProvider } from '@/lib/auth';
import { SituationProvider } from '@/lib/situation';
import './globals.css';

export const metadata: Metadata = {
  title: '童锦程练爱助手',
  description: '用深情祖师爷的思维框架分析人际关系',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={notoSans.variable}>
      <body className="font-sans">
        <AuthProvider>
          <SituationProvider>{children}</SituationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
