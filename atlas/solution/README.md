# 方案设计（Solution）

- 状态：已确认
- 关联需求：REQ-001 ~ REQ-007
- 建模：**跳过**（用户 JSON 文件；会话仍内存；情境前端 Storage）
- 全局架构：[architecture.md](architecture.md)

## 功能清单

| 功能ID | 文档 | 关联 REQ | 暴露面 | 优先级 |
|--------|------|----------|--------|--------|
| F-000 | [F-000-项目基建.md](features/F-000-项目基建.md) | 全部 | 无 | P0 |
| F-001 | [F-001-skill与prompt引擎.md](features/F-001-skill与prompt引擎.md) | REQ-001 | 无 | P0 |
| F-002 | [F-002-情感咨询对话.md](features/F-002-情感咨询对话.md) | REQ-002 | API-001, UI-001, UI-002 | P0 |
| F-003 | [F-003-截图复盘分析.md](features/F-003-截图复盘分析.md) | REQ-003 | API-002, UI-003 | P0 |
| F-004 | [F-004-回复建议生成.md](features/F-004-回复建议生成.md) | REQ-004 | API-003, UI-004 | P0 |
| F-005 | [F-005-用户认证.md](features/F-005-用户认证.md) | REQ-005 | API-004, UI-005 | P0 |
| F-006 | [F-006-微信小程序.md](features/F-006-微信小程序.md) | REQ-006 | API-005, apps/mini | P0 |
| F-007 | [F-007-情境打通与教练输出.md](features/F-007-情境打通与教练输出.md) | REQ-007 | API-001/003 增量 + UID-006 | P0 |

## 契约清单

| 契约ID | 类型 | 文档 | 关联功能 | 一句话 |
|--------|------|------|----------|--------|
| — | HTTP 通用 | [_common.md](contracts/_common.md) | 全部 API | 响应格式、错误码、CORS |
| API-001 | HTTP | [API-001-对话咨询.md](contracts/API-001-对话咨询.md) | F-002 | POST 多轮情感咨询（需登录） |
| API-002 | HTTP | [API-002-截图复盘.md](contracts/API-002-截图复盘.md) | F-003 | POST 上传截图分析（需登录） |
| API-003 | HTTP | [API-003-回复建议.md](contracts/API-003-回复建议.md) | F-004 | POST 生成回复候选（需登录） |
| API-004 | HTTP | [API-004-用户认证.md](contracts/API-004-用户认证.md) | F-005 | 注册/登录/me |
| API-005 | HTTP | [API-005-微信登录.md](contracts/API-005-微信登录.md) | F-006 | 微信 code 换 JWT |
| UI-001 | 前端 | [UI-001-首页.md](contracts/UI-001-首页.md) | F-002 | 落地页与导航 |
| UI-002 | 前端 | [UI-002-对话咨询页.md](contracts/UI-002-对话咨询页.md) | F-002 | /chat |
| UI-003 | 前端 | [UI-003-截图复盘页.md](contracts/UI-003-截图复盘页.md) | F-003 | /review |
| UI-004 | 前端 | [UI-004-回复建议页.md](contracts/UI-004-回复建议页.md) | F-004 | /reply |
| UI-005 | 前端 | [UI-005-登录注册页.md](contracts/UI-005-登录注册页.md) | F-005 | /login /register |

## 开发任务

见 [atlas/todo.md](../todo.md)

## AI 决策记录（本阶段 Agent 自行决定，供审阅）

| 决策点 | 选择 | 依据 |
|--------|------|------|
| 仓库结构 | pnpm monorepo | Skill 根目录 + `apps/web` + `apps/api`，便于一体交付 |
| 后端 | Node.js + Fastify + TypeScript | 与 FE 同语言；流式 LLM 友好；Windows 本地易跑 |
| 前端 | Next.js 15 (App Router) + Tailwind CSS | 公众 Web MVP 标准栈；UID 样式待定先用 Tailwind 默认 |
| LLM | OpenAI 兼容 API（env 配置） | 支持 OpenAI / DeepSeek / 其他兼容网关；humanTodo H-001 |
| 视觉/OCR | 同一 LLM 多模态模型 | 截图复盘走 vision；模型名 `LLM_VISION_MODEL` 可独立 |
| 持久化 | v1 内存 Session（Map） | 无登录 MVP；重启丢失会话可接受 |
| Prompt | 读取根目录 `SKILL.md` + 摘要注入 system | Web 与 Cursor Skill 人格一致 |
| 部署 | 本地 `pnpm dev`；可选 Docker Compose | humanTodo H-005 正式环境后续定 |

> 审阅时重点看此表；有异议选审阅闸门「我要调整」。
