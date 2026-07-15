# code-patterns — 前端（apps/web）

> greenfield 模式 B · 阶段 3 初稿。

## 一、目录约定

- 页面：`app/{route}/page.tsx` 对应 UI-xxx
- 组件：`components/{feature}/`
- API 调用：`lib/api.ts` 统一 fetch，base `/api`（Next rewrites 到 api:3001）

## 二、状态

- 对话 sessionId：存 `sessionStorage`
- 截图复盘 → 回复页：query `?partnerMessage=` 或 sessionStorage `reviewContext`

## 三、写法锚点（待 dev 补充）

- Server Components 用于静态壳；交互页 `'use client'`
- Tailwind 工具类；样式待定

## 四、测试

- 阶段 5 Playwright：`/`、`/chat`、`/review`、`/reply` 可访问
