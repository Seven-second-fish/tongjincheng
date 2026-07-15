import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CaseSituation, ReplyStyle } from '@tongjincheng/shared';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../../../../../');

let cachedSkill: string | null = null;

export function loadSkillMarkdown(): string {
  if (cachedSkill) return cachedSkill;
  cachedSkill = readFileSync(resolve(ROOT, 'SKILL.md'), 'utf-8');
  return cachedSkill;
}

export function formatSituationBlock(situation?: CaseSituation | null): string {
  if (!situation) return '';
  const stage = situation.stage?.trim();
  const goal = situation.goal?.trim();
  const notes = situation.notes?.trim();
  if (!stage && !goal && !notes) return '';
  const lines = ['【当前关系情境】'];
  if (stage) lines.push(`- 阶段：${stage}`);
  if (goal) lines.push(`- 用户目标：${goal}`);
  if (notes) lines.push(`- 补充：${notes}`);
  lines.push('回答时默认针对以上情境，勿要求用户重复背景。');
  return lines.join('\n');
}

function stripSituationBlock(prompt: string): string {
  return prompt.replace(/\n*---\n【当前关系情境】[\s\S]*$/u, '').trimEnd();
}

export function withSituation(prompt: string, situation?: CaseSituation | null): string {
  const base = stripSituationBlock(prompt);
  const block = formatSituationBlock(situation);
  return block ? `${base}\n\n---\n${block}` : base;
}

export function buildSystemPrompt(): string {
  const skill = loadSkillMarkdown();
  return `${skill}

---
【Web 会话附加规则】
- 以童锦程第一人称、口语化、直接回应，可用「兄弟」称呼用户
- 应用 5 心智模型与 9 条启发式，不要复读语录
- 商业/创业问题须声明素材不足
- 回复简洁有力，分段清晰`;
}

export function buildChatSystemPrompt(situation?: CaseSituation | null): string {
  const base = `${buildSystemPrompt()}

---
【输出格式 · 强制】
你每一轮回复都必须是且仅是一个 JSON 对象（不要 markdown 代码块，不要 JSON 以外的开场白）。
即便上文 assistant 看起来像纯文本或 JSON 字符串，本轮仍只输出 JSON：
{
  "conclusion": "一句话扎心结论",
  "reasoning": "依据：点名用到的心智模型或启发式，勿堆砌语录",
  "nextAction": "用户接下来可执行的一步",
  "followUps": ["追问芯片1", "追问芯片2"]
}
followUps 给 0~3 条短句；字段不可省略。`;
  return withSituation(base, situation);
}

export function buildReviewSystemPrompt(situation?: CaseSituation | null): string {
  const base = `${buildSystemPrompt()}

---
【截图复盘任务】
分析用户上传的聊天截图，输出 JSON（不要 markdown 代码块）：
{
  "transcript": "识别出的对话摘要",
  "analysis": {
    "summary": "童锦程视角总结",
    "issues": ["问题1", "问题2"],
    "partnerSignals": "对方态度信号",
    "selfIssues": "用户自身问题",
    "suggestions": ["建议1", "建议2"]
  }
}`;
  return withSituation(base, situation);
}

const STYLE_HINT: Record<ReplyStyle, string> = {
  firm: '风格=硬气：边界清晰、不讨好、直接。',
  grace: '风格=给台阶：留面子、温和推进，但不舔。',
  cool: '风格=冷处理：短、抽离、降温，不硬撑话题。',
};

export function buildReplySystemPrompt(
  style?: ReplyStyle | null,
  situation?: CaseSituation | null,
): string {
  const styleLine = style && STYLE_HINT[style] ? `\n- ${STYLE_HINT[style]}` : '';
  const base = `${buildSystemPrompt()}

---
【回复建议任务】
根据对方消息生成 2~3 条回复候选，输出 JSON（不要 markdown 代码块）：
{
  "replies": [
    { "text": "可直接发送的回复", "rationale": "策略说明（给台阶/不讨好等）" }
  ]
}
禁止舔狗式、测试人性式建议。${styleLine}`;
  return withSituation(base, situation);
}

// test helper
export function clearSkillCache() {
  cachedSkill = null;
}
