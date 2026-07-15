# T-013 [FE] Auth 壳与路由门禁

## 一、目标

全局 AuthProvider；Header 登录态；保护 `/chat` `/review` `/reply`。

## 二、涉及文件

- `apps/web/app/layout.tsx` — 挂 Provider
- `apps/web/components/PageShell.tsx` / `AuthGate.tsx`
- `apps/web/lib/api.ts` — 自动带 Authorization
