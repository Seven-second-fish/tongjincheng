import { describe, it, expect } from 'vitest';
import { toStructured, composeReply } from '../src/llm/structured-chat.js';

describe('toStructured', () => {
  it('parses valid JSON', () => {
    const s = toStructured(
      JSON.stringify({
        conclusion: '她不喜欢你',
        reasoning: '忽冷忽热=不确定',
        nextAction: '停三天',
        followUps: ['怎么体面抽身？'],
      }),
    );
    expect(s.conclusion).toBe('她不喜欢你');
    expect(s.nextAction).toBe('停三天');
    expect(s.followUps).toEqual(['怎么体面抽身？']);
  });

  it('never shows debug fallback for plain prose', () => {
    const prose =
      '兄弟，她不喜欢你。\n\n人性不可考验，她在测你底线。\n\n停三天不主动，去健身。';
    const s = toStructured(prose);
    expect(s.conclusion).toContain('不喜欢你');
    expect(s.reasoning).toContain('人性不可考验');
    expect(s.nextAction).toContain('停三天');
    expect(s.reasoning).not.toMatch(/未解析/);
    expect(composeReply(s)).toContain('不喜欢你');
  });

  it('single paragraph stays in conclusion only', () => {
    const s = toStructured('兄弟，别纠结了。');
    expect(s.conclusion).toBe('兄弟，别纠结了。');
    expect(s.reasoning).toBe('');
    expect(s.nextAction).toBe('');
  });
});
