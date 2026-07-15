# [T-001] 项目脚手架 monorepo — 构思落盘 [FULL]

- 任务：**T-001**
- 端：**FULL**
- 功能：[F-000](../solution/features/F-000-项目基建.md)
- 关联 REQ：全部
- depends_on：—

## 一、需求理解

- **核心目标**：pnpm monorepo，本地 `pnpm dev` 同时启动 api:3001 与 web:3000，GET `/health` 可用。
- **必须满足**：workspace、shared 类型包、Next rewrite `/api/*` → api、`.env.example`
- **明确不做**：业务路由、Skill 迁移（T-002）

## 二、数据模型

无持久化。

## 三、接口契约

| 接口 | 方法 | 说明 |
|------|------|------|
| `/health` | GET | `{ status: 'ok' }` |

## 四、状态机

无。

## 五、核心流程

### 目的

建立可开发、可构建的单仓库骨架。

### 需要什么

| 类别 | 具体项 |
|------|--------|
| 根配置 | `package.json`, `pnpm-workspace.yaml`, `.gitignore` |
| API | `apps/api` Fastify 入口 `index.ts` |
| Web | `apps/web` Next.js App Router |
| 共享 | `packages/shared` 导出 DTO 类型 |

### 怎么做

#### 5.1 初始化 workspace

- **要达成**：pnpm 识别 apps/* 与 packages/*
- **做法**：
  1. 根 `package.json` scripts: `dev`, `build`, `lint`
  2. `pnpm-workspace.yaml` 声明 `apps/*`, `packages/*`
  3. `concurrently` 并行 dev

#### 5.2 API 健康检查

- **要达成**：`Fastify.listen` 3001，`GET /health` 200
- **做法**：`apps/api/src/index.ts` 注册 health 路由

#### 5.3 Web 代理

- **要达成**：浏览器 `/api/health` 转发到 api
- **做法**：`apps/web/next.config.ts` rewrites

## 六、依赖与配置

- Node ≥ 20，pnpm ≥ 9

## 七、文件清单

- `apps/api/src/index.ts`
- `apps/web/app/layout.tsx`
- `packages/shared/src/index.ts`

## 八、风险与回滚

- 端口冲突 → env `API_PORT`/`WEB_PORT`

## 九、AC 对照

- F-000 验收：install + dev 启动；health 200
