'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatStructured } from '@tongjincheng/shared';
import { AuthGate } from '@/components/AuthGate';
import { PageShell } from '@/components/PageShell';
import { SituationBar } from '@/components/SituationBar';
import { postChat } from '@/lib/api';
import { useSituation } from '@/lib/situation';

const EXAMPLES = [
  '她对我忽冷忽热，喜不喜欢我？',
  '我想测试他会不会主动找我，该不该故意冷他？',
  '事业刚起步，对方说我太忙，怎么平衡？',
];

type Msg =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string; structured: ChatStructured };

export default function ChatPage() {
  const { toSituationPayload } = useSituation();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('chatSessionId');
    if (stored) setSessionId(stored);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = useCallback(
    async (override?: string) => {
      const text = (override ?? input).trim();
      if (!text || loading) return;
      setError('');
      setInput('');
      setMessages((m) => [...m, { role: 'user', content: text }]);
      setLoading(true);
      try {
        const data = await postChat(sessionId, text, toSituationPayload());
        setSessionId(data.sessionId);
        sessionStorage.setItem('chatSessionId', data.sessionId);
        setMessages((m) => [
          ...m,
          {
            role: 'assistant',
            content: data.reply,
            structured: data.structured,
          },
        ]);
      } catch (e) {
        setError(e instanceof Error ? e.message : '发送失败');
      } finally {
        setLoading(false);
      }
    },
    [input, loading, sessionId, toSituationPayload],
  );

  return (
    <AuthGate>
      <PageShell title="咨询祖师爷">
        <div className="mx-auto flex h-[calc(100vh-53px)] max-w-2xl flex-col px-4 py-4">
          <SituationBar />

          {messages.length === 0 && (
            <div className="mb-4">
              <p className="text-sm text-stone-500">先填上方情境，再抛问题。示例：</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    className="rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-left text-xs text-stone-300 hover:border-amber-700 hover:text-amber-400"
                    onClick={() => void send(ex)}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 space-y-4 overflow-y-auto pb-4">
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-stone-800 px-4 py-3 text-sm text-stone-100">
                    {m.content}
                  </div>
                </div>
              ) : (
                <CoachCard
                  key={i}
                  structured={m.structured}
                  onFollowUp={(q) => void send(q)}
                />
              ),
            )}
            {loading && (
              <p className="animate-pulse text-sm text-amber-500/80">祖师爷正在拆…</p>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="mb-2 text-sm text-red-400">{error}</p>}

          <div className="flex gap-2 border-t border-stone-800 pt-3">
            <textarea
              className="input-field min-h-[48px] flex-1 resize-none"
              placeholder="描述当下纠结…"
              rows={2}
              value={input}
              maxLength={2000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button
              type="button"
              disabled={!input.trim() || loading}
              onClick={() => void send()}
              className="btn-primary shrink-0 self-end"
            >
              咨询
            </button>
          </div>
        </div>
      </PageShell>
    </AuthGate>
  );
}

function CoachCard({
  structured,
  onFollowUp,
}: {
  structured: ChatStructured;
  onFollowUp: (q: string) => void;
}) {
  return (
    <div className="max-w-[95%] space-y-3 rounded-2xl border border-stone-800 border-l-2 border-l-amber-500 bg-stone-900/90 p-4">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-amber-500/80">结论</p>
        <p className="mt-1 whitespace-pre-wrap text-sm font-medium leading-relaxed text-stone-100">
          {structured.conclusion}
        </p>
      </div>
      {structured.reasoning?.trim() ? (
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">依据</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-stone-400">
            {structured.reasoning}
          </p>
        </div>
      ) : null}
      {structured.nextAction?.trim() ? (
        <div className="rounded-xl bg-amber-950/30 px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-amber-500/80">下一步</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-amber-100/90">{structured.nextAction}</p>
        </div>
      ) : null}
      {structured.followUps?.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {structured.followUps.map((q) => (
            <button
              key={q}
              type="button"
              className="rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-400 hover:border-amber-600 hover:text-amber-400"
              onClick={() => onFollowUp(q)}
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
