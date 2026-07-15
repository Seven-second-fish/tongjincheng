# [T-004] 截图复盘 API — 构思落盘 [BE]

- 任务：**T-004**
- 端：**BE**
- 功能：[F-003](../solution/features/F-003-截图复盘分析.md)
- 契约：[API-002](../solution/contracts/API-002-截图复盘.md)
- 关联 REQ：REQ-003
- depends_on：T-002

## 一、需求理解

- **核心目标**：`POST /api/review` 接收 multipart 图片，视觉模型输出结构化复盘 JSON。
- **必须满足**：png/jpg/webp、≤5MB；`transcript` 与 `analysis.summary` 非空才 200；否则 422。
- **明确不做**：OCR 本地引擎、图片持久化、多图批量。

## 二、数据模型

无持久化。请求内 `buffer → base64`，响应类型 `ReviewResponse`（`@tongjincheng/shared`）。

## 三、接口契约

| 字段 | 方向 | 类型 | 说明 |
|------|------|------|------|
| image | 请求 | File | multipart 字段名 `image` |
| transcript | 响应 | `string` | 对话识别摘要 |
| analysis | 响应 | `ReviewAnalysis` | summary/issues/partnerSignals/selfIssues/suggestions |

## 四、状态机

单次请求无状态：`上传校验 → vision 调用 → JSON 解析 → 业务校验 → 200 | 4xx`。

## 五、核心流程

### 目的

实现 API-002，将聊天截图转为童锦程视角复盘报告。

### 需要什么

| 类别 | 具体项 |
|------|--------|
| 路由 | `registerReviewRoutes` in `apps/api/src/routes/review.ts` |
| Prompt | `buildReviewSystemPrompt()` |
| 视觉 LLM | `visionJsonCompletion(system, userText, base64, mime)` |
| 解析 | `parseJsonFromLlm<ReviewResponse>(raw)` |

### 怎么做

#### 5.1 接收并校验上传

- **要达成**：Fastify multipart，MIME 与大小限制
- **做法**：`request.file()` 缺失抛 400；`ALLOWED` Set 校验 mimetype；`toBuffer()` 后 >5MB 抛 `PAYLOAD_TOO_LARGE` 413

#### 5.2 调用视觉模型

- **要达成**：base64 data URL 传入 vision API
- **做法**：`visionJsonCompletion(buildReviewSystemPrompt(), '请分析这张聊天截图…', base64, mime)`；无 key 时 `mockVisionJson()`

#### 5.3 解析与业务校验

- **要达成**：剥离 markdown 代码块，字段完整才返回
- **做法**：`parseJsonFromLlm<ReviewResponse>(raw)`；若 `!parsed.transcript?.trim() || !parsed.analysis?.summary` 抛 `UNPROCESSABLE` 422；否则 `reply.send(ok(parsed))`

## 六、依赖与配置

- `@fastify/multipart` 在 `apps/api/src/index.ts` 注册
- `LLM_VISION_MODEL` 或回退 `LLM_MODEL`（默认 `gpt-4o`）
- OpenAI SDK `image_url` data URI 格式：`data:${mime};base64,${base64}`
- 无 API key 时 `visionJsonCompletion` 返回 `mockVisionJson()` 固定演示 JSON

## 七、文件清单

- `apps/api/src/routes/review.ts` — `registerReviewRoutes`, `ALLOWED` MIME Set
- `apps/api/src/llm/prompts/tong-jincheng.ts` — `buildReviewSystemPrompt`
- `apps/api/src/llm/client.ts` — `visionJsonCompletion`, `parseJsonFromLlm`, `mockVisionJson`
- `packages/shared/src/index.ts` — `ReviewResponse`, `ReviewAnalysis`
- `apps/api/src/index.ts` — 路由注册

## 八、风险与回滚

- 模糊截图识别失败 → 422 UNPROCESSABLE，文案「换清晰截图或改用手打描述」
- LLM 输出 markdown 包裹 JSON → `parseJsonFromLlm` 正则提取 `{…}` 块
- 大图内存峰值 → 5MB 硬限制 + `toBuffer()` 一次性读入
- 非聊天截图 → 业务校验 transcript/summary 为空则拒绝

## 九、AC 对照

| AC | 场景 | 期望 HTTP/code |
|----|------|----------------|
| AC-003-01 | 合法 png ≤5MB | 200 + transcript + analysis |
| AC-003-02 | 非图片 mime | 400 VALIDATION_ERROR |
| AC-003-03 | >5MB | 413 PAYLOAD_TOO_LARGE |
| AC-003-04 | 无法识别 | 422 UNPROCESSABLE |
| AC-003-05 | 成功响应 | issues/suggestions 为 string[] |
