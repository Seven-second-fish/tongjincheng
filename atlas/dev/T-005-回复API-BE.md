# [T-005] 回复建议 API — 构思落盘 [BE]

- 任务：**T-005**
- 端：**BE**
- 功能：[F-004](../solution/features/F-004-回复建议生成.md)
- 契约：[API-003](../solution/contracts/API-003-回复建议.md)
- 关联 REQ：REQ-004
- depends_on：T-002

## 一、需求理解

- **核心目标**：`POST /api/reply` 根据对方消息生成 2~3 条可发送回复及策略说明。
- **必须满足**：`partnerMessage` 必填；过滤无效条目后至少 2 条否则 422；禁止舔狗/测试人性（prompt 约束）。
- **明确不做**：session 续聊、自动发送、对方画像持久化。

## 二、数据模型

无持久化。请求 `ReplyRequest`，响应 `{ replies: ReplyItem[] }`，每项 `{ text, rationale }`。

## 三、接口契约

| 字段 | 方向 | 类型 | 说明 |
|------|------|------|------|
| partnerMessage | 请求 | `string` | 必填 |
| myContext | 请求 | `string?` | 处境补充 |
| sessionId | 请求 | `string?` | 预留，当前未用 |
| replies | 响应 | `ReplyItem[]` | 长度 2~3 |

## 四、状态机

无状态单次生成：校验 → 拼 user prompt → LLM → 解析过滤 → 数量校验 → 200。

## 五、核心流程

### 目的

实现 API-003，输出结构化回复候选。

### 需要什么

| 类别 | 具体项 |
|------|--------|
| 路由 | `registerReplyRoutes` in `apps/api/src/routes/reply.ts` |
| Prompt | `buildReplySystemPrompt()` |
| LLM | `chatCompletion` + `parseJsonFromLlm<ReplyResponse>` |

### 怎么做

#### 5.1 校验与组装 user prompt

- **要达成**：空 `partnerMessage` 400；可选 context 拼接
- **做法**：`!partnerMessage?.trim()` → `VALIDATION_ERROR`；`userPrompt` 合并「对方发来的消息」与「我的处境补充」段落

#### 5.2 调用 LLM

- **要达成**：system 用回复专用 prompt，单次 user 消息
- **做法**：`chatCompletion([{ role: 'system', content: buildReplySystemPrompt() }, { role: 'user', content: userPrompt }])`

#### 5.3 解析、过滤与响应

- **要达成**：有效 replies ≥2 才成功
- **做法**：`parseJsonFromLlm<ReplyResponse>(raw)`；`(parsed.replies ?? []).filter(r => r.text && r.rationale).slice(0, 3)`；`<2` 条抛 `UNPROCESSABLE` 422；`reply.send(ok({ replies }))`

## 六、依赖与配置

- 同 T-003 LLM 环境变量（`LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`）
- `temperature: 0.8`（chat 路由）vs 截图 vision `0.5` — 回复路由复用 chatCompletion 默认 0.8
- `ReplyRequest.sessionId` 契约预留，路由体未读取，不影响 MVP

## 七、文件清单

- `apps/api/src/routes/reply.ts` — `registerReplyRoutes`
- `apps/api/src/llm/prompts/tong-jincheng.ts` — `buildReplySystemPrompt`
- `apps/api/src/llm/client.ts` — `chatCompletion`, `parseJsonFromLlm`
- `packages/shared/src/index.ts` — `ReplyRequest`, `ReplyResponse`, `ReplyItem`
- `apps/api/src/index.ts` — 路由注册

## 八、风险与回滚

- LLM 返回 1 条或缺 rationale → filter 后 `<2` 抛 422「生成回复不足，请重试」
- 回复过于讨好 → `buildReplySystemPrompt` 禁止舔狗/测试人性约束
- JSON 解析失败 → `parseJsonFromLlm` → 422 UNPROCESSABLE
- `myContext` 过长 → 前端 maxLength 500；后端 MVP 未二次截断

## 九、AC 对照

| AC | 场景 | 期望 |
|----|------|------|
| AC-004-01 | 合法 partnerMessage | 200，replies 2~3 条 |
| AC-004-02 | partnerMessage 空 | 400 VALIDATION_ERROR |
| AC-004-03 | 每条 reply | 含 text + rationale |
| AC-004-06 | LLM 有效条目 <2 | 422 UNPROCESSABLE |
