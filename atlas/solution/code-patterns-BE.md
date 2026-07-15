# code-patterns — 后端（apps/api）

> greenfield 模式 B · 阶段 3 初稿；dev 阶段对齐 §三。

## 一、模块约定

- 路由：`src/routes/{name}.ts`，注册于 `src/index.ts`
- LLM 调用只允许经 `src/llm/client.ts`
- Prompt 构建：`src/llm/prompts/tong-jincheng.ts` 读取根目录 `SKILL.md`

## 二、错误处理

- 业务错误抛 `AppError(code, message, statusCode)`
- 全局 handler 映射为 `_common.md` 响应格式

## 三、写法锚点（待 dev 补充）

- 参考 Fastify 官方 TypeScript 模板
- multipart：`@fastify/multipart`，单文件 5MB

## 四、测试

- Vitest + `fastify.inject()` 测路由
- LLM mock：`vi.mock('../llm/client')`
