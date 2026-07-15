import OpenAI from 'openai';
import { AppError } from '../errors.js';

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

let client: OpenAI | null = null;

function getClient(): OpenAI | null {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;
  if (!client) {
    client = new OpenAI({
      apiKey,
      baseURL: process.env.LLM_BASE_URL ?? 'https://api.openai.com/v1',
    });
  }
  return client;
}

export function isLlmConfigured(): boolean {
  return Boolean(process.env.LLM_API_KEY);
}

export async function chatCompletion(
  messages: ChatMessage[],
  options?: { json?: boolean },
): Promise<string> {
  const openai = getClient();
  if (!openai) {
    return mockChatReply(messages);
  }
  try {
    const res = await openai.chat.completions.create({
      model: process.env.LLM_MODEL ?? 'gpt-4o-mini',
      messages,
      temperature: 0.8,
      ...(options?.json ? { response_format: { type: 'json_object' as const } } : {}),
    });
    const content = res.choices[0]?.message?.content;
    if (!content) throw new AppError('LLM_UNAVAILABLE', '模型未返回内容', 503);
    return content;
  } catch (e) {
    if (e instanceof AppError) throw e;
    // 部分兼容接口不支持 response_format，降级重试
    if (options?.json) {
      try {
        const res = await openai!.chat.completions.create({
          model: process.env.LLM_MODEL ?? 'gpt-4o-mini',
          messages,
          temperature: 0.8,
        });
        const content = res.choices[0]?.message?.content;
        if (!content) throw new AppError('LLM_UNAVAILABLE', '模型未返回内容', 503);
        return content;
      } catch (e2) {
        if (e2 instanceof AppError) throw e2;
        throw new AppError('LLM_UNAVAILABLE', 'LLM 调用失败', 503);
      }
    }
    throw new AppError('LLM_UNAVAILABLE', 'LLM 调用失败', 503);
  }
}

export async function visionJsonCompletion(
  systemPrompt: string,
  userText: string,
  imageBase64: string,
  mimeType: string,
): Promise<string> {
  const openai = getClient();
  if (!openai) {
    return mockVisionJson();
  }
  try {
    const model = process.env.LLM_VISION_MODEL ?? process.env.LLM_MODEL ?? 'gpt-4o';
    const res = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: userText },
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
          ],
        },
      ],
      temperature: 0.5,
    });
    const content = res.choices[0]?.message?.content;
    if (!content) throw new AppError('LLM_UNAVAILABLE', '模型未返回内容', 503);
    return content;
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw new AppError('LLM_UNAVAILABLE', '视觉模型调用失败', 503);
  }
}

function mockChatReply(messages: ChatMessage[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const sys = messages.find((m) => m.role === 'system')?.content ?? '';
  const isReplyTask = sys.includes('回复建议任务');
  if (isReplyTask) {
    const styleHint = sys.includes('硬气') ? '硬气' : sys.includes('冷处理') ? '冷处理' : '给台阶';
    return JSON.stringify({
      replies: [
        {
          text: styleHint === '冷处理' ? '嗯，我这两天有点忙，改天再说。' : '这件事我想清楚再说，先把边界放这儿。',
          rationale: `演示模式·${styleHint}：先稳住自己，不讨好。`,
        },
        {
          text: '我更希望你直接一点。你现在是什么意思？',
          rationale: '演示模式：要承诺，别猜。',
        },
      ],
    });
  }

  if (lastUser.includes('喜不喜欢') || lastUser.includes('忽冷忽热')) {
    return JSON.stringify({
      conclusion: '兄弟，如果你还在问她喜不喜欢你——答案就是不喜欢。',
      reasoning: '吸引力法则：真喜欢不会把你晾在不确定里；你在消耗注意力，不是在增长稀缺。',
      nextAction: '先停追问，把一周精力投回自己看得见的增长上。',
      followUps: ['要不要拆她最近三条回复？', '怎么体面地抽身？'],
    });
  }

  return JSON.stringify({
    conclusion: `兄弟，关键不在套路，在于你有没有吸引对方的理由。`,
    reasoning: `真诚是最高级的套路。你描述的是：${lastUser.slice(0, 40)}…`,
    nextAction: '先把你的需求说清楚，别考验人性。',
    followUps: ['我该怎么开口说需求？'],
  });
}

function mockVisionJson(): string {
  return JSON.stringify({
    transcript: '（演示模式）对方：嗯嗯  我：在吗',
    analysis: {
      summary: '兄弟，这对话一眼就能看出敷衍，别骗自己了。',
      issues: ['对方回复过短，投入度低', '你在单方面推进话题'],
      partnerSignals: '礼貌敷衍，没有延续意愿',
      selfIssues: '可能追问太密，缺少吸引',
      suggestions: ['减少舔狗式追问', '把精力放在提升自己上', '直接表达你的需求或体面抽身'],
    },
  });
}

export function parseJsonFromLlm<T>(raw: string): T {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  const jsonStr = jsonMatch ? jsonMatch[0] : trimmed;
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    throw new AppError('UNPROCESSABLE', '无法解析模型输出', 422);
  }
}
