# 架构与实现

## 技术栈

| 层 | 选型 | 说明 |
|----|------|------|
| 包管理 | pnpm workspace | 根目录 `pnpm-workspace.yaml` |
| 语言 | TypeScript 5.x | 前后端统一 |
| 前端框架 | Next.js 15 (App Router) | `apps/web` |
| UI | Tailwind CSS + 少量 shadcn/ui 风格组件 | 样式待定，MVP 用中性默认主题 |
| 后端框架 | Fastify 5 | `apps/api` |
| LLM | OpenAI SDK（兼容 baseURL） | `apps/api/src/llm/` |
| Skill 素材 | 根目录 `SKILL.md` + `references/` | 从 `_source-skill` 迁移；Cursor 可 `npx skills add .` |
| 会话 | 内存 Map（sessionId → messages[]） | v2 可换 Redis |
| 用户认证 | JWT（jose）+ scrypt + JSON 文件用户库 | 对话/截图/回复需登录；`apps/api/data/users.json` |
| 测试 | Vitest（api）+ Playwright（web 冒烟，阶段 5） | |

## 系统架构图

```
┌─────────────┐     HTTP      ┌──────────────┐     HTTPS      ┌─────────────┐
│  Browser    │ ────────────► │  apps/web    │ ─────────────► │  apps/api   │
│  (公众用户)  │   /api/* 代理  │  Next.js     │   REST JSON    │  Fastify    │
└─────────────┘               └──────────────┘                └──────┬──────┘
                                                                     │
                     ┌───────────────────────────────────────────────┤
                     │                                               │
              ┌──────▼──────┐                              ┌─────────▼────────┐
              │ SKILL.md    │                              │ OpenAI-compatible │
              │ references/ │  system prompt 构建           │ LLM API           │
              └─────────────┘                              └──────────────────┘

┌─────────────┐
│ Cursor/IDE  │ ──► 根目录 Skill 包（SKILL.md 触发词）
└─────────────┘
```

## 目录结构（目标）

```
tongjincheng/
├── SKILL.md                    # Cursor/Claude Skill（REQ-001）
├── references/research/        # 调研素材
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── routes/         # chat, review, reply
│   │   │   ├── llm/            # client, prompts
│   │   │   ├── session/        # in-memory store
│   │   │   └── plugins/        # cors, multipart
│   │   └── package.json
│   └── web/
│       ├── app/
│       │   ├── page.tsx        # UI-001
│       │   ├── chat/page.tsx   # UI-002
│       │   ├── review/page.tsx # UI-003
│       │   └── reply/page.tsx  # UI-004
│       ├── components/
│       └── package.json
├── packages/
│   └── shared/                 # 共享类型（API DTO）
├── atlas/                      # Agileflow 文档
├── pnpm-workspace.yaml
├── package.json
└── .env.example
```

## 追溯矩阵

| REQ | 功能ID | 接口/页面 | 模块 |
|-----|--------|-----------|------|
| REQ-001 | F-001 | — | skill + prompt |
| REQ-002 | F-002 | API-001, UI-001, UI-002 | chat |
| REQ-003 | F-003 | API-002, UI-003 | review |
| REQ-004 | F-004 | API-003, UI-004 | reply |
| — | F-000 | — | monorepo |

---

## 测试依赖与环境

### 依赖清单

| 依赖 | 类型 | L3 策略 | L5 策略 | 配置方式 |
|------|------|---------|---------|----------|
| LLM API | 第三方 | mock 固定回复 | 真连 | `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` |
| Vision 模型 | 第三方 | mock OCR 文本 | 真连 | `LLM_VISION_MODEL`（默认同 LLM_MODEL） |

### 环境变量（`.env.example`）

```
LLM_API_KEY=
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
LLM_VISION_MODEL=gpt-4o
API_PORT=3001
WEB_PORT=3000
```

### 本地验证

```bash
pnpm install
pnpm dev          # 并行启动 api + web
pnpm --filter api test
pnpm --filter web build
```

### Mock 与真连

- L3：LLM client 注入 mock，返回固定 JSON
- L5：需 humanTodo H-001 提供 Key 后冒烟

---

## 可观测性

| 项 | 选型 |
|----|------|
| 日志 | Fastify 内置 pino |
| 请求 ID | `x-request-id` 入站生成 |

### REQ→event 映射（摘要）

| REQ | 场景 | event | level |
|-----|------|-------|-------|
| REQ-002 | 对话完成 | chat.completed | INFO |
| REQ-003 | 复盘完成 | review.completed | INFO |
| REQ-004 | 回复生成 | reply.generated | INFO |

---

## L1–L5 验证命令

| 层 | 命令 | 通过标准 |
|----|------|----------|
| L1 | `pnpm lint` | 无 error |
| L2 | `pnpm build` | api + web 构建成功 |
| L3 | `pnpm --filter api test` | 全过 |
| L4 | `pnpm --filter api test:cov` | 变更模块 ≥80%（严谨） |
| L5 | 手动 / Playwright 冒烟 | 三页面可访问 + 对话 API 200 |
