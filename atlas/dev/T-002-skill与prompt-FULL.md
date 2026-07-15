# [T-002] Skill 迁移与 Prompt 引擎 — 构思落盘 [FULL]

- 任务：**T-002**
- 端：**FULL**
- 功能：[F-001](../solution/features/F-001-skill与prompt引擎.md)
- 关联 REQ：REQ-001
- depends_on：T-001

## 一、需求理解

- **核心目标**：根目录 `SKILL.md` 作为童锦程人格唯一文本源；API 通过 `tong-jincheng.ts` 构建三类 system prompt（对话 / 截图 / 回复）。
- **必须满足**：5 心智模型 + 9 启发式完整保留；Web 附加规则（口语化、禁止复读语录）；内存缓存避免重复读盘。
- **明确不做**：修改 upstream 调研语义、Web 路由、前端硬编码人格。

## 二、数据模型

无持久化。运行时 `cachedSkill: string | null` 缓存 `SKILL.md` 全文。

## 三、接口契约

| 导出函数 | 输入 | 输出 | 消费方 |
|----------|------|------|--------|
| `loadSkillMarkdown()` | — | `string` | 内部 |
| `buildSystemPrompt()` | — | 对话 system | `chat.ts` |
| `buildReviewSystemPrompt()` | — | 截图 JSON system | `review.ts` |
| `buildReplySystemPrompt()` | — | 回复 JSON system | `reply.ts` |
| `clearSkillCache()` | — | void | 单元测试 |

## 四、状态机

无。`cachedSkill` 首次 `loadSkillMarkdown()` 填充，进程内复用；测试可 `clearSkillCache()` 重置。

## 五、核心流程

### 目的

将 Skill 知识库与 Web LLM 调用解耦，保证人格一致性。

### 需要什么

| 类别 | 具体项 |
|------|--------|
| 知识库 | 根 `SKILL.md`（frontmatter `tong-jincheng-perspective`） |
| 加载器 | `apps/api/src/llm/prompts/tong-jincheng.ts` |
| 路径解析 | `fileURLToPath` + 五级 `resolve` 至 monorepo 根 |

### 怎么做

#### 5.1 读取并缓存 SKILL.md

- **要达成**：单次 IO，后续命中内存
- **做法**：`loadSkillMarkdown()` 用 `readFileSync(resolve(ROOT, 'SKILL.md'))`；`cachedSkill` 非空则直接返回

#### 5.2 构建对话 system prompt

- **要达成**：完整 Skill + Web 会话规则
- **做法**：`buildSystemPrompt()` 拼接 Skill 正文与「第一人称 / 5 模型 / 9 启发式 / 商业素材不足 / 简洁分段」附加段

#### 5.3 构建任务专用 prompt

- **要达成**：截图与回复输出结构化 JSON
- **做法**：
  1. `buildReviewSystemPrompt()` 在 `buildSystemPrompt()` 后追加 transcript + analysis 字段说明
  2. `buildReplySystemPrompt()` 追加 replies[{text,rationale}] 格式与「禁止舔狗/测试人性」约束

## 六、依赖与配置

- Node `fs`/`path`/`url` 标准库；无额外 npm 依赖
- `ROOT = resolve(__dirname, '../../../../../')` 从 `apps/api/src/llm/prompts/` 回溯至 monorepo 根
- 部署时须保证 `SKILL.md` 与 `apps/api` 相对路径不变；Docker 镜像须 COPY 根目录 Skill 文件

## 七、文件清单

- `SKILL.md`（根目录，frontmatter `name: tong-jincheng-perspective`）
- `references/research/*.md`（6 份调研附件）
- `LICENSE`（MIT）
- `apps/api/src/llm/prompts/tong-jincheng.ts`
- 消费方：`chat.ts`（`buildSystemPrompt`）、`review.ts`（`buildReviewSystemPrompt`）、`reply.ts`（`buildReplySystemPrompt`）

## 八、风险与回滚

- Skill 路径错误 → `loadSkillMarkdown` 抛 ENOENT；CI 加 `existsSync(SKILL.md)` 断言
- Prompt 过长超 token → 后续可截断 research 引用，当前 MVP 全量注入 system
- 缓存导致热更新不生效 → 开发模式重启 api 或单测调用 `clearSkillCache()`
- 上游 Skill 升级 → 仅替换 `SKILL.md` + references，不改 `tong-jincheng.ts` 拼接逻辑即可回滚

## 九、AC 对照

| AC | 验证点 | 实现锚点 |
|----|--------|----------|
| AC-001-01 | Skill 文件齐全 | 根 `SKILL.md` + `references/research/` |
| AC-001-02 | 触发词 | SKILL frontmatter description |
| AC-001-03 | 5 模型 + 9 启发式 | SKILL 正文章节 |
| AC-001-05 | 诚实边界 | SKILL 局限段 + `buildSystemPrompt` 商业素材不足规则 |
| 集成 | prompt 非空含关键词 | `buildSystemPrompt()` 返回含「吸引力」「给台阶」 |
