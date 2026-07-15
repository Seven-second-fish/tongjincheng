import type { ChatStructured } from '@tongjincheng/shared';
import { parseJsonFromLlm } from './client.js';

export function composeReply(s: ChatStructured): string {
  const parts = [s.conclusion?.trim(), s.reasoning?.trim(), s.nextAction?.trim()].filter(Boolean);
  return parts.join('\n\n');
}

/** 将模型原文转为教练卡结构；解析失败时按段落兜底，绝不输出调试文案 */
export function toStructured(raw: string): ChatStructured {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      conclusion: '先把情况说清楚。',
      reasoning: '',
      nextAction: '',
      followUps: [],
    };
  }

  try {
    const parsed = parseJsonFromLlm<Partial<ChatStructured> & Record<string, unknown>>(trimmed);
    if (parsed && typeof parsed === 'object' && ('conclusion' in parsed || 'reasoning' in parsed || 'nextAction' in parsed)) {
      const conclusion =
        String(parsed.conclusion ?? '').trim() ||
        String(parsed.summary ?? '').trim() ||
        '';
      if (conclusion) {
        return {
          conclusion,
          reasoning: String(parsed.reasoning ?? '').trim(),
          nextAction: String(parsed.nextAction ?? '').trim(),
          followUps: Array.isArray(parsed.followUps)
            ? parsed.followUps.map((x) => String(x).trim()).filter(Boolean).slice(0, 3)
            : [],
        };
      }
    }
  } catch {
    // fall through to prose split
  }

  return proseToStructured(trimmed);
}

function proseToStructured(text: string): ChatStructured {
  const paras = text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paras.length >= 3) {
    return {
      conclusion: paras[0],
      reasoning: paras.slice(1, -1).join('\n\n'),
      nextAction: paras[paras.length - 1],
      followUps: [],
    };
  }
  if (paras.length === 2) {
    return {
      conclusion: paras[0],
      reasoning: paras[1],
      nextAction: '',
      followUps: [],
    };
  }

  // 单段：整段作为结论，不伪造「依据/下一步」占位
  return {
    conclusion: text,
    reasoning: '',
    nextAction: '',
    followUps: [],
  };
}
