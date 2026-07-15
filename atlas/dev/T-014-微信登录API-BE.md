# T-014 [BE] 微信登录 API — F-006 / API-005

## 目标

用户模型支持 `openid`；实现 `POST /api/auth/wechat`；Vitest mock 覆盖 AC-006-01~03。

## 文件

- `apps/api/src/auth/store.ts` — findOrCreateByOpenid
- `apps/api/src/auth/wechat.ts` — code→openid
- `apps/api/src/routes/auth.ts` — 路由
- `apps/api/test/wechat-auth.test.ts`
