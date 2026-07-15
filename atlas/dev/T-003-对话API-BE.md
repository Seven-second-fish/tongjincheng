# [T-003] 对话咨询 API — 构思落盘 [BE]

- 任务：**T-003**
- 端：**BE**
- 功能：[F-002](../solution/features/F-002-情感咨询对话.md)
- 契约：[API-001](../solution/contracts/API-001-对话咨询.md)
- 关联 REQ：REQ-002
- depends_on：T-002

## 一、需求理解

- **核心目标**：`POST /api/chat` 支持多轮情感咨询，服务端维护 session 历史，首条注入童锦程 system prompt。
- **必须满足**：`sessionId` 可选（缺省 UUID）；`message` 1~2000 字校验；统一 `ok()` 响应包装。
- **明确不做**：用户账号、持久化 session、流式输出。

## 二、数据模型

内存 Map：`sessions: Map<string, ChatMessage[]>`（`session/store.ts`）。每条 session 首元素为 `{ role: 'system', content: buildSystemPrompt() }`。

## 三、接口契约

| 字段 | 方向 | 类型 | 说明 |
|------|------|------|------|
| sessionId | 请求 | `string?` | 不传则 `uuidv4()` |
| message | 请求 | `string` | 必填，≤2000 |
| sessionId | 响应 | `string` | 回传便于续聊 |
| reply | 响应 | `string` | assistant 正文 |
| role | 响应 | `'assistant'` | 固定 |

## 四、状态机

```
[新 session] → history 空 → 注入 system → push user → LLM → push assistant → 返回
[续 session] → getSession(id) → push user → LLM → push assistant → 返回
```

## 五、核心流程

### 目的

实现 API-001 多轮对话，复用 F-001 prompt 与会话存储。

### 需要什么

| 类别 | 具体项 |
|------|--------|
| 路由 | `registerChatRoutes` in `apps/api/src/routes/chat.ts` |
| Prompt | `buildSystemPrompt()` |
| LLM | `chatCompletion(messages)` |
| 会话 | `getSession`, `appendMessage`（路由内直接 push history） |

### 怎么做

#### 5.1 注册路由与校验

- **要达成**：Fastify `POST /api/chat`，Body 类型 `ChatRequest`
- **做法**：空/超长 `message` 抛 `AppError('VALIDATION_ERROR', …, 400)`；`sessionId = incomingId?.trim() || uuidv4()`

#### 5.2 组装消息历史

- **要达成**：首访注入 system，后续保留上下文
- **做法**：`getSession(sessionId)`；`history.length === 0` 时 `push({ role: 'system', content: buildSystemPrompt() })`；再 `push` user message

#### 5.3 调用 LLM 并响应

- **要达成**：assistant 回复写回 history 并返回 DTO
- **做法**：`replyText = await chatCompletion(history)` → `history.push({ role: 'assistant', content: replyText })` → `reply.send(ok({ sessionId, reply: replyText, role: 'assistant' }))`

## 六、依赖与配置

- `uuid` v4 生成 sessionId
- `@tongjincheng/shared` 导出 `ChatRequest` / `ChatResponse`
- `AppError` + `ok()` 统一错误与成功包装（`apps/api/src/errors.ts`）
- 环境变量 `LLM_API_KEY` 缺失时 `chatCompletion` 走 `mockChatReply`（本地可测）

## 七、文件清单

- `apps/api/src/routes/chat.ts` — `registerChatRoutes`
- `apps/api/src/session/store.ts` — `getSession`, `appendMessage`, `clearSessions`
- `apps/api/src/llm/client.ts` — `chatCompletion`, `ChatMessage` 类型
- `apps/api/src/llm/prompts/tong-jincheng.ts` — `buildSystemPrompt`
- `apps/api/src/index.ts` — 注册 `registerChatRoutes`
- `packages/shared/src/index.ts`

## 八、风险与回滚

- 内存 session 进程重启丢失 → MVP 可接受；生产需 Redis + TTL
- 历史无限增长超 token → 后续在 `chatCompletion` 前截断旧轮次
- LLM 503 → `AppError('LLM_UNAVAILABLE')` 由全局 error handler 返回
- 并发同 session 双写 → 单进程 Map 串行；多实例需 sticky session 或外存

## 九、AC 对照

| AC | Given | When | Then |
|----|-------|------|------|
| AC-002-01 | 有效 message | POST /api/chat | 200 + 非空 reply |
| AC-002-02 | 已有 sessionId | 第二轮 POST | 上下文连贯（history 含 prior） |
| AC-002-03 | message 空或 >2000 | POST | 400 VALIDATION_ERROR |
