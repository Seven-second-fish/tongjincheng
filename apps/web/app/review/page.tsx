'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReviewResponse } from '@tongjincheng/shared';
import { AuthGate } from '@/components/AuthGate';
import { PageShell } from '@/components/PageShell';
import { SituationBar } from '@/components/SituationBar';
import { postReview } from '@/lib/api';
import { useSituation } from '@/lib/situation';

export default function ReviewPage() {
  const router = useRouter();
  const { toSituationPayload, setLastReview } = useSituation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ReviewResponse | null>(null);

  const onFile = (f: File | null) => {
    setFile(f);
    setResult(null);
    setError('');
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const submit = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError('');
    try {
      const data = await postReview(file, toSituationPayload());
      setResult(data);
      setLastReview(data.transcript, data.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : '分析失败');
    } finally {
      setLoading(false);
    }
  };

  const goReply = () => {
    if (!result) return;
    setLastReview(result.transcript, result.analysis, result.transcript.slice(0, 500));
    router.push('/reply?from=review');
  };

  return (
    <AuthGate>
      <PageShell title="截图复盘">
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
          <SituationBar />
          <p className="text-sm text-stone-500">请勿上传含身份证、银行卡等敏感信息。</p>

          <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-stone-700 bg-stone-900/50 p-10 transition hover:border-amber-700/60">
            <span className="text-sm text-stone-400">点击上传 png/jpg/webp（≤5MB）</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </label>

          {preview && (
            <img
              src={preview}
              alt="预览"
              className="max-h-64 rounded-xl border border-stone-800 object-contain"
            />
          )}

          <button
            type="button"
            disabled={!file || loading}
            onClick={() => void submit()}
            className="btn-primary w-full py-3"
          >
            {loading ? '分析中…' : '开始复盘'}
          </button>

          {error && <p className="text-sm text-red-400">{error}</p>}

          {result && (
            <div className="space-y-4">
              <div className="card border-l-2 border-l-amber-500 space-y-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-amber-500/80">
                  教练结论
                </p>
                <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-stone-100">
                  {result.analysis.summary}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="card">
                  <h3 className="text-sm font-medium text-amber-500/90">对方信号</h3>
                  <p className="mt-2 text-sm text-stone-400">{result.analysis.partnerSignals}</p>
                </div>
                <div className="card">
                  <h3 className="text-sm font-medium text-amber-500/90">你的问题</h3>
                  <p className="mt-2 text-sm text-stone-400">{result.analysis.selfIssues}</p>
                </div>
              </div>

              <Section title="问题点" items={result.analysis.issues} />
              <Section title="建议动作" items={result.analysis.suggestions} />

              <details className="text-xs text-stone-600">
                <summary className="cursor-pointer text-stone-500">识别对话摘要</summary>
                <p className="mt-2 whitespace-pre-wrap text-stone-500">{result.transcript}</p>
              </details>

              <button type="button" onClick={goReply} className="btn-primary w-full py-3">
                根据复盘写回复 →
              </button>
            </div>
          )}
        </div>
      </PageShell>
    </AuthGate>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="card">
      <h3 className="text-sm font-medium text-amber-500/90">{title}</h3>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-stone-400">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
