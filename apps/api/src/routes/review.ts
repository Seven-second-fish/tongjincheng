import type { FastifyInstance } from 'fastify';
import type { CaseSituation, ReviewResponse } from '@tongjincheng/shared';
import { AppError, ok } from '../errors.js';
import { optionalAuth } from '../auth/plugin.js';
import { buildReviewSystemPrompt } from '../llm/prompts/tong-jincheng.js';
import { parseJsonFromLlm, visionJsonCompletion } from '../llm/client.js';

const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

function parseSituationField(raw?: string): CaseSituation | null {
  if (!raw?.trim()) return null;
  try {
    return JSON.parse(raw) as CaseSituation;
  } catch {
    return null;
  }
}

export async function registerReviewRoutes(app: FastifyInstance) {
  app.post('/api/review', { preHandler: optionalAuth }, async (request, reply) => {
    const data = await request.file();
    if (!data) {
      throw new AppError('VALIDATION_ERROR', '请上传 image 字段', 400);
    }

    const mime = data.mimetype;
    if (!ALLOWED.has(mime)) {
      throw new AppError('VALIDATION_ERROR', '仅支持 png/jpg/webp', 400);
    }

    const buffer = await data.toBuffer();
    if (buffer.length > 5 * 1024 * 1024) {
      throw new AppError('PAYLOAD_TOO_LARGE', '图片不能超过 5MB', 413);
    }

    const fields = data.fields as Record<string, { value?: string } | undefined> | undefined;
    const situationRaw =
      fields && typeof fields.situation === 'object' ? fields.situation?.value : undefined;
    const situation = parseSituationField(situationRaw);

    const base64 = buffer.toString('base64');
    const raw = await visionJsonCompletion(
      buildReviewSystemPrompt(situation),
      '请分析这张聊天截图，按 system 要求的 JSON 格式输出。',
      base64,
      mime,
    );

    const parsed = parseJsonFromLlm<ReviewResponse>(raw);

    if (!parsed.transcript?.trim() || !parsed.analysis?.summary) {
      throw new AppError('UNPROCESSABLE', '无法识别对话内容，请换清晰截图或改用手打描述', 422);
    }

    return reply.send(ok(parsed));
  });
}
