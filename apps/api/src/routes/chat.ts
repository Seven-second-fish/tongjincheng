import type { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import type { ChatRequest } from '@tongjincheng/shared';
import { AppError, ok } from '../errors.js';
import { optionalAuth } from '../auth/plugin.js';
import { buildChatSystemPrompt } from '../llm/prompts/tong-jincheng.js';
import { chatCompletion } from '../llm/client.js';
import { composeReply, toStructured } from '../llm/structured-chat.js';
import { getSession } from '../session/store.js';

export async function registerChatRoutes(app: FastifyInstance) {
  app.post<{ Body: ChatRequest }>(
    '/api/chat',
    { preHandler: optionalAuth },
    async (request, reply) => {
      const { sessionId: incomingId, message, situation } = request.body ?? ({} as ChatRequest);

      if (!message?.trim()) {
        throw new AppError('VALIDATION_ERROR', 'message 不能为空', 400);
      }
      if (message.length > 2000) {
        throw new AppError('VALIDATION_ERROR', 'message 不能超过 2000 字', 400);
      }

      const sessionId = incomingId?.trim() || uuidv4();
      const history = getSession(sessionId);
      const systemContent = buildChatSystemPrompt(situation ?? null);

      if (history.length === 0) {
        history.push({ role: 'system', content: systemContent });
      } else if (history[0]?.role === 'system') {
        history[0].content = systemContent;
      } else {
        history.unshift({ role: 'system', content: systemContent });
      }

      history.push({ role: 'user', content: message.trim() });
      const raw = await chatCompletion(history, { json: true });
      const structured = toStructured(raw);
      const replyText = composeReply(structured);
      // 历史里保留 JSON，避免多轮被散文格式带跑
      history.push({ role: 'assistant', content: JSON.stringify(structured) });

      return reply.send(
        ok({
          sessionId,
          reply: replyText,
          role: 'assistant' as const,
          structured,
        }),
      );
    },
  );
}
