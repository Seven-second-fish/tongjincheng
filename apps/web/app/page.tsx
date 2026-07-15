import Link from 'next/link';
import { SiteHeader } from '@/components/PageShell';

const features = [
  {
    href: '/chat',
    title: '对话咨询',
    desc: '用童锦程视角聊情感困惑，直白有用',
  },
  {
    href: '/review',
    title: '截图复盘',
    desc: '上传聊天截图，找出问题出在哪',
  },
  {
    href: '/reply',
    title: '帮写回复',
    desc: '对方消息不知道怎么回？给你 2~3 条候选',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-brand-bg">
      <SiteHeader />

      <section className="relative overflow-hidden px-4 py-20 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-brand-bg to-brand-bg" />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-500">
            深情祖师爷视角
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight text-stone-50 md:text-5xl">
            真诚才是
            <br />
            <span className="text-amber-400">最高级的套路</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-stone-400">
            不是复读语录——用吸引力、给台阶、别考验人性的方式，帮你看透关系。
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/chat" className="btn-primary px-8 py-3">
              开始咨询
            </Link>
            <Link href="/review" className="btn-secondary px-8 py-3">
              上传截图复盘
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-3xl gap-4 px-4 pb-12 md:grid-cols-3">
        {features.map((f) => (
          <Link key={f.href} href={f.href} className="card group transition hover:border-amber-700/50">
            <h2 className="font-semibold text-amber-400 group-hover:text-amber-300">{f.title}</h2>
            <p className="mt-2 text-sm text-stone-400">{f.desc}</p>
          </Link>
        ))}
      </section>

      <footer className="border-t border-stone-800 py-8 text-center text-xs text-stone-500">
        <p>仅供参考，请结合真实关系判断。基于 MIT 开源 Skill 二次开发，与官方小程序无关联。</p>
        <p className="mt-2 text-stone-600">
          Cursor 触发词：童锦程 · 深情祖师爷 · 景辰怎么看
        </p>
      </footer>
    </main>
  );
}
