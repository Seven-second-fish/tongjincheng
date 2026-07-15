# 项目待办事项

## 项目信息
- 项目名称：童锦程练爱助手（tongjincheng）
- 路径：`D:\Projects\Demo\tongjincheng`

## 流程进度
- [x] 需求澄清 ✅（含增量 REQ-007）
- [x] 数据建模（跳过）✅
- [x] 方案设计 ✅（含 F-007）
- [x] 开发实现（增量 REQ-007：T-018~T-023）
- [x] 测试验收（REQ-007）

## 决策委派
- 全局：**AI自主**

## 开发任务

### T-001：[FULL] 项目脚手架 monorepo — F-000
- [x] **① 构思落盘** → `atlas/dev/T-001-项目脚手架-FULL.md`
- [x] **② 按 五、核心流程 写码**
- [x] **③ 对照 REQ 验收 AC**

### T-002：[FULL] Skill 迁移与 Prompt 引擎 — F-001
- [x] **①** → `atlas/dev/T-002-skill与prompt-FULL.md`
- [x] **②** **③**

### T-003：[BE] 对话咨询 API — F-002 / API-001
- [x] **①** → `atlas/dev/T-003-对话API-BE.md`
- [x] **②** **③**

### T-004：[BE] 截图复盘 API — F-003 / API-002
- [x] **①** → `atlas/dev/T-004-截图API-BE.md`
- [x] **②** **③**

### T-005：[BE] 回复建议 API — F-004 / API-003
- [x] **①** → `atlas/dev/T-005-回复API-BE.md`
- [x] **②** **③**

### T-006：[FE] 首页与 Web 壳 — UI-001
- [x] **①** → `atlas/dev/T-006-首页-FE.md`
- [x] **②** **③**

### T-007：[FE] 对话咨询页 — UI-002
- [x] **①** → `atlas/dev/T-007-对话页-FE.md`
- [x] **②** **③**

### T-008：[FE] 截图复盘页 — UI-003
- [x] **①** → `atlas/dev/T-008-截图页-FE.md`
- [x] **②** **③**

### T-009：[FE] 回复建议页 — UI-004
- [x] **①** → `atlas/dev/T-009-回复页-FE.md`
- [x] **②** **③**

### T-010：[BE] 认证 API — F-005 / API-004
- [x] **①** → `atlas/dev/T-010-认证API-BE.md`
- [x] **②** **③**

### T-011：[BE] 业务 API 鉴权 — F-005
- [x] **①** → `atlas/dev/T-011-业务鉴权-BE.md`
- [x] **②** **③**

### T-012：[FE] 登录注册页 — UI-005
- [x] **①** → `atlas/dev/T-012-登录注册页-FE.md`
- [x] **②** **③**

### T-013：[FE] Auth 壳与门禁 — UI-005
- [x] **①** → `atlas/dev/T-013-Auth壳门禁-FE.md`
- [x] **②** **③**

### T-014：[BE] 微信登录 API — F-006 / API-005
- [x] **①** → `atlas/dev/T-014-微信登录API-BE.md`
- [x] **②** **③**

### T-015：[FULL] 小程序脚手架 — F-006
- [x] **①** → `atlas/dev/T-015-小程序脚手架-FULL.md`
- [x] **②** **③**

### T-016：[FE] 小程序业务页 — F-006
- [x] **①** → `atlas/dev/T-016-小程序业务页-FE.md`
- [x] **②** **③**

### T-017：[FULL] 小程序文档验收 — F-006
- [x] **①** → `atlas/dev/T-017-小程序文档验收-FULL.md`
- [x] **②** **③**

### T-018：[BE] Situation DTO + Prompt 注入 — F-007
- [x] **① 构思落盘** → `atlas/dev/T-018-情境Prompt注入-BE.md`
- [x] **② 按构思写码**
- [x] **③ 对照 AC 验收**

### T-019：[BE] 回复 reviewContext + style — F-007
- [x] **①** → `atlas/dev/T-019-回复context与风格-BE.md`
- [x] **②** **③**

### T-020：[BE] 对话结构化输出 — F-007
- [x] **①** → `atlas/dev/T-020-对话结构化-BE.md`
- [x] **②** **③**

### T-021：[FE] Web 情境工作台与三页串联 — F-007 / UID-006
- [x] **①** → `atlas/dev/T-021-Web情境与串联-FE.md`
- [x] **②** **③**

### T-022：[FE] 教练式 UI（结构卡 + 风格） — F-007
- [x] **①** → `atlas/dev/T-022-教练式UI-FE.md`
- [x] **②** **③**

### T-023：[FE] 小程序情境同步 — F-007
- [x] **①** → `atlas/dev/T-023-小程序情境同步-FE.md`
- [x] **②** **③**

## 变更历史
| 时间 | 操作 | 说明 |
|------|------|------|
| 2026-07-13 | H-001/H-002 | Key 已配置；AI 视觉 design-system 落地 |
| 2026-07-13 | 阶段 4/5 | dev×9 + 测试 PASS |
| 2026-07-15 | H-004 + REQ-005 | 删 `_source-skill`；登录 T-010~013 完成；API 10/10 |
| 2026-07-15 | REQ-006 | 微信原生小程序 apps/mini + /api/auth/wechat |
| 2026-07-15 | REQ-007 | 情境打通 1+3 + 教练输出 2/4；T-018~023 |
