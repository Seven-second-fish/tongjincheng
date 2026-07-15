# 童锦程练爱助手

基于 [hotcoffeeshake/tong-jincheng-skill](https://github.com/hotcoffeeshake/tong-jincheng-skill) 的 **Skill + Web + 微信小程序** 项目。

## 能力

- **Cursor Skill**：根目录 `SKILL.md`，触发词「童锦程 / 深情祖师爷 / 景辰怎么看」
- **Web**：邮箱注册登录 + 对话 / 截图复盘 / 帮写回复
- **微信小程序**：原生 TS/JS 小程序（`apps/mini`）+ 微信/开发态登录

## 快速开始（Web）

```bash
pnpm install
pnpm build
pnpm dev     # api :3001 + web :3000
```

浏览器 http://localhost:3000 → 直接用对话 / 复盘 / 回复（默认**免登录调试**）

### LLM / JWT / 登录 / 微信配置

```bash
cp .env.example .env
# LLM_API_KEY、JWT_SECRET
# AUTH_REQUIRED=false / NEXT_PUBLIC_AUTH_REQUIRED=false  → 免登录（当前默认）
# 上线前改成 true 强制登录
# 真机小程序登录：WECHAT_APPID、WECHAT_SECRET
```

无 LLM Key 时 Web/API 走演示模式。用户数据：`apps/api/data/users.json`。

## 微信小程序

真机条件、步骤与**公网 HTTPS 费用说明**见：
[docs/微信小程序真机上线指南.md](docs/微信小程序真机上线指南.md)

1. 保持 `pnpm dev`（至少 API 在 `3001`）
2. 打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
3. **导入项目** → 目录选 `apps/mini`
4. 详情 → 本地设置 → 勾选 **不校验合法域名**
5. 登录页：未配 AppID 时点 **模拟登录**；已配则用 **微信一键登录**

API 地址默认 `http://127.0.0.1:3001`。真机调试可在控制台执行：

```js
wx.setStorageSync('API_BASE', 'https://你的公网API')
```

## 项目结构

```
├── SKILL.md
├── apps/api/             # Fastify（含 /api/auth/wechat）
├── apps/web/             # Next.js
├── apps/mini/            # 微信原生小程序
├── packages/shared/
├── docs/                 # 运维/上线说明
└── atlas/
```

## 文档

见 `atlas/`。

## 许可证

MIT（与上游 Skill 一致）
