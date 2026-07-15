# T-010 [BE] 认证 API — F-005 / API-004

## 一、目标

实现注册、登录、/me；用户 JSON 持久化；JWT 签发。

## 二、涉及文件

- `apps/api/src/auth/store.ts` — 用户读写
- `apps/api/src/auth/password.ts` — scrypt
- `apps/api/src/auth/jwt.ts` — jose 签发/校验
- `apps/api/src/routes/auth.ts` — 路由
- `packages/shared` — DTO 类型

## 三~九、要点

- 邮箱 lower-case 去重；密码 ≥6
- `JWT_SECRET` 缺省开发密钥（生产需 H-007）
- Vitest：注册成功、冲突、登录失败、/me
