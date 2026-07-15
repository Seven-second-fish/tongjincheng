'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { ReplyItem, ReplyStyle } from '@tongjincheng/shared';
import { AuthGate } from '@/components/AuthGate';
import { PageShell } from '@/components/PageShell';
import { SituationBar } from '@/components/SituationBar';
import { postReply } from '@/lib/api';
import { useSituation } from '@/lib/situation';

const STYLES: { id: ReplyStyle; label: string; hint: string }[] = [
  { id: 'firm', label: '硬气', hint: '边界清晰、不讨好' },
  { id: 'grace', label: '给台阶', hint: '留面子、温和推进' },
  { id: 'cool', label: '冷处理', hint: '短、抽离、降温' },
];

function ReplyForm() {
  const searchParams = useSearchParams();
  const { caseState, toSituationPayload, toReviewContext } = useSituation();
  const [partnerMessage, setPartnerMessage] = useState('');
  const [myContext, setMyContext] = useState('');
  const [style, setStyle] = useState<ReplyStyle>('firm');
  const [replies, setReplies] = useState<ReplyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<number | null>(null);
  const [fromReview, setFromReview] = useState(false);

  useEffect(() => {
    const from = searchParams.get('from');
    const q = searchParams.get('partnerMessage');
    if (from === 'review' && caseState.lastReview) {
      setFromReview(true);
      setPartnerMessage(caseState.lastReview.partnerMessageHint || caseState.lastReview.transcript.slice(0, 500));
      const a = caseState.lastReview.analysis;
      setMyContext(
        [
          caseState.stage && `阶段：${caseState.stage}`,
          caseState.goal && `目标：${caseState.goal}`,
          `复盘：${a.summary}`,
          a.suggestions?.length ? `建议：${a.suggestions.join('；')}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      );
      return;
    }
    if (q) setPartnerMessage(decodeURIComponent(q));
    else if (caseState.lastReview?.partnerMessageHint) {
      setPartnerMessage(caseState.lastReview.partnerMessageHint);
    }
  }, [searchParams, caseState.lastReview, caseState.stage, caseState.goal]);

  const submit = async () => {
    if (!partnerMessage.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const data = await postReply({
        partnerMessage,
        myContext: myContext || null,
        situation: toSituationPayload(),
        reviewContext: toReviewContext(),
        style,
      });
      setReplies(data.replies);
    } catch (e) {
      setError(e instanceof Error ? e.message : '生成失败');
    } finally {
      setLoading(false);
    }
  };

  const copy = async (idx: number, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <SituationBar />

      {fromReview && caseState.lastReview && (
        <div className="rounded-2xl border border-amber-900/40 bg-amber-950/25 px-4 py-3 text-sm text-amber-100/90">
          <p className="text-[11px] font-medium uppercase tracking-wide text-amber-500/80">
            已从复盘带入
          </p>
          <p className="mt-1">{caseState.lastReview.analysis.summary}</p>
        </div>
      )}

      <label className="block">
        <span className="text-sm font-medium text-stone-300">对方发来的消息 *</span>
        <textarea
          className="input-field mt-2"
          rows={4}
          value={partnerMessage}
          onChange={(e) => setPartnerMessage(e.target.value)}
          placeholder="粘贴对方的消息…"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-stone-300">我的处境（选填，已可被情境栏/复盘覆盖）</span>
        <textarea
          className="input-field mt-2"
          rows={3}
          maxLength={800}
          value={myContext}
          onChange={(e) => setMyContext(e.target.value)}
          placeholder="比如：暧昧阶段 / 刚吵架…"
        />
      </label>

      <div>
        <p className="mb-2 text-sm font-medium text-stone-300">回复风格</p>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStyle(s.id)}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                style === s.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                  : 'border-stone-700 text-stone-400 hover:border-amber-700'
              }`}
            >
              <span className="block font-medium">{s.label}</span>
              <span className="text-stone-500">{s.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!partnerMessage.trim() || loading}
        onClick={() => void submit()}
        className="btn-primary w-full py-3"
      >
        {loading ? '生成中…' : '生成回复稿'}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {replies.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-stone-500">挑一条复制发出去，对照 rationale 练判断</p>
          {replies.map((r, i) => (
            <div key={i} className="card border-l-2 border-l-amber-500">
              <p className="text-[11px] font-medium uppercase tracking-wide text-amber-500/80">
                候选 {i + 1}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-stone-100">{r.text}</p>
              <p className="mt-3 text-xs text-stone-500">
                <span className="text-stone-400">策略：</span>
                {r.rationale}
              </p>
              <button
                type="button"
                onClick={() => void copy(i, r.text)}
                className="mt-3 text-xs text-amber-500 hover:text-amber-400"
              >
                {copied === i ? '已复制' : '复制这条'}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-stone-600">仅供参考，请结合真实关系判断。不要用来操纵或测试对方。</p>
    </div>
  );
}

export default function ReplyPage() {
  return (
    <AuthGate>
      <PageShell title="帮写回复">
        <Suspense fallback={<div className="p-8 text-sm text-stone-500">加载中…</div>}>
          <ReplyForm />
        </Suspense>
      </PageShell>
    </AuthGate>
  );
}
