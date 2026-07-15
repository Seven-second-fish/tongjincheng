# 人类待办（humanTodo）

| ID | 事项 | 关联 | 状态 | 说明 |
|----|------|------|------|------|
| H-001 | 提供 LLM API Key | Web BE | ✅ | 已写入根目录 `.env` |
| H-002 | 视觉风格 / 参考稿 | UID-001~004 | ✅ | AI 推荐：深色暖琥珀主题，见 [design-system.md](solution/design-system.md) |
| H-003 | 确认免责声明文案 | REQ-002~004 | ⬜ | MVP 使用页脚简短版；正式对外需法务审阅 |
| H-004 | 是否保留 `_source-skill/` | REQ-001 | ✅ | 已删除；Skill 已在根目录 |
| H-005 | 部署目标 | 全项目 | ⬜ | 先讲解方案，用户确认后再执行 |
| H-006 | 微信小程序 AppID/Secret | REQ-006 | ⬜ | 代码已就绪；真机登录需填 `WECHAT_APPID`/`WECHAT_SECRET`；本地可用「模拟登录」 |
| H-007 | JWT_SECRET 生产密钥 | REQ-005 | ⬜ | 上线前须换成随机长密钥（开发可用默认） |
| H-008 | 小程序正式 appid | REQ-006 | ⬜ | `project.config.json` 当前为 touristappid；申请后替换 |
