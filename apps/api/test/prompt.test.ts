import { describe, it, expect } from 'vitest';
import { buildSystemPrompt, loadSkillMarkdown } from '../src/llm/prompts/tong-jincheng.js';

describe('prompt engine', () => {
  it('AC-001 loads SKILL.md with core models', () => {
    const skill = loadSkillMarkdown();
    expect(skill).toContain('吸引力原则');
    expect(skill).toContain('给台阶');
    expect(skill).toContain('人性不可考验');
  });

  it('buildSystemPrompt includes skill content', () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain('童锦程');
    expect(prompt).toContain('真诚才是最高级的套路');
  });
});
