import type { FastifyInstance } from 'fastify';
import type { ReplyRequest, ReplyResponse, ReviewContextPayload } from '@tongjincheng/shared';
import { AppError, ok } from '../errors.js';
import { optionalAuth } from '../auth/plugin.js';
import { buildReplySystemPrompt } from '../llm/prompts/tong-jincheng.js';
import { chatCompletion, parseJsonFromLlm } from '../llm/client.js';

function formatReviewContext(ctx?: ReviewContextPayload | null): string {
  if (!ctx?.summary?.trim()) return '';
  const issues = (ctx.issues ?? []).filter(Boolean).join('；');
  const suggestions = (ctx.suggestions ?? []).filter(Boolean).join('；');
  return [
    '【来自截图复盘】',
    `总结：${ctx.summary.trim()}`,
    ctx.partnerSignals?.trim() ? `对方信号：${ctx.partnerSignals.trim()}` : '',
    issues ? `问题点：${issues}` : '',
    suggestions ? `建议方向：${suggestions}` : '',
    '生成回复时对齐以上判断，不要与复盘结论打架。',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function registerReplyRoutes(app: FastifyInstance) {
  app.post<{ Body: ReplyRequest }>(
    '/api/reply',
    { preHandler: optionalAuth },
    async (request, reply) => {
      const { partnerMessage, myContext, situation, reviewContext, style } =
        request.body ?? ({} as ReplyRequest);

      if (!partnerMessage?.trim()) {
        throw new AppError('VALIDATION_ERROR', 'partnerMessage 不能为空', 400);
      }

      const userPrompt = [
        `对方发来的消息：\n${partnerMessage.trim()}`,
        myContext?.trim() ? `我的处境补充：\n${myContext.trim()}` : '',
        formatReviewContext(reviewContext ?? null),
      ]
        .filter(Boolean)
        .join('\n\n');

      const raw = await chatCompletion(
        [
          { role: 'system', content: buildReplySystemPrompt(style ?? null, situation ?? null) },
          { role: 'user', content: userPrompt },
        ],
        { json: true },
      );

      const parsed = parseJsonFromLlm<ReplyResponse>(raw);
      const replies = (parsed.replies ?? []).filter((r) => r.text && r.rationale).slice(0, 3);

      if (replies.length < 2) {
        throw new AppError('UNPROCESSABLE', '生成回复不足，请重试', 422);
      }

      return reply.send(ok({ replies }));
    },
  );
}
