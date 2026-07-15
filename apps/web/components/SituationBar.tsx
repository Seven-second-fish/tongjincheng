'use client';

import { useState } from 'react';
import { useSituation } from '@/lib/situation';

const STAGES = ['暧昧', '热恋', '冷战', '分手边缘', '同事/朋友', '其他'];

export function SituationBar() {
  const { caseState, setField, clear, hasSituation } = useSituation();
  const [open, setOpen] = useState(true);

  const summary =
    [caseState.stage, caseState.goal].filter(Boolean).join(' · ') ||
    (caseState.lastReview ? '已带入复盘' : '未填情境');

  return (
    <div className="mb-4 rounded-2xl border border-amber-900/40 bg-amber-950/20">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-amber-500/80">关系情境</p>
          <p className="mt-0.5 text-sm text-stone-200">{summary}</p>
        </div>
        <span className="text-xs text-stone-500">{open ? '收起' : '展开'}</span>
      </button>

      {open && (
        <div className="space-y-3 border-t border-amber-900/30 px-4 py-3">
          <div>
            <p className="mb-2 text-xs text-stone-500">关系阶段</p>
            <div className="flex flex-wrap gap-2">
              {STAGES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setField('stage', s === caseState.stage ? '' : s)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                    caseState.stage === s
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-stone-700 text-stone-400 hover:border-amber-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-xs text-stone-500">我的目标</span>
            <input
              className="input-field mt-1"
              value={caseState.goal}
              onChange={(e) => setField('goal', e.target.value)}
              placeholder="例如：判断去留 / 找回主动权 / 体面结束"
              maxLength={80}
            />
          </label>

          <label className="block">
            <span className="text-xs text-stone-500">补充（选填）</span>
            <textarea
              className="input-field mt-1"
              rows={2}
              value={caseState.notes}
              onChange={(e) => setField('notes', e.target.value)}
              placeholder="认识多久、最近一次冲突…三页共用，不用每页重讲"
              maxLength={300}
            />
          </label>

          {caseState.lastReview && (
            <p className="rounded-lg bg-stone-950/50 px-3 py-2 text-xs text-amber-200/80">
              已带入复盘结论：{caseState.lastReview.analysis.summary.slice(0, 60)}
              {caseState.lastReview.analysis.summary.length > 60 ? '…' : ''}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-stone-600">
              {hasSituation ? '已同步到对话 / 复盘 / 回复' : '填写后自动带入 AI 请求'}
            </p>
            <button
              type="button"
              className="text-xs text-stone-500 hover:text-red-400"
              onClick={() => {
                if (confirm('清空当前关系情境？')) clear();
              }}
            >
              清空
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
