# 视觉设计系统（H-002 · AI 推荐）

- 状态：已确认（用户授权 AI 推荐）
- 关联：UID-001 ~ UID-004
- 平台：Web

## 设计意图

「街头智慧 + 直播直给 + 克制高级」——对标童锦程「深情祖师爷」人设：不娘、不土、不心灵鸡汤粉，暖色但有力量。

## 色彩

| Token | 值 | 用途 |
|-------|-----|------|
| `brand-bg` | `#0c0a09` (stone-950) | 页面主背景 |
| `brand-surface` | `#1c1917` (stone-900) | 卡片、顶栏 |
| `brand-accent` | `#f59e0b` (amber-500) | CTA、强调、标签 |
| `brand-accent-hover` | `#d97706` (amber-600) | 按钮 hover |
| `brand-text` | `#fafaf9` (stone-50) | 主文字 |
| `brand-muted` | `#a8a29e` (stone-400) | 次要说明 |
| `brand-user-bubble` | `#292524` | 用户消息气泡 |
| `brand-ai-bubble` | `#1c1917` + amber 左边框 | 祖师爷回复 |

## 字体

- **中文**：Noto Sans SC（next/font，`weights: 400,500,700`）
- **英文/数字**：继承 sans

## 组件规范

- **主按钮**：`bg-amber-500 text-stone-950 font-medium rounded-xl`
- **次按钮**：`border border-stone-700 text-stone-200 rounded-xl`
- **卡片**：`bg-stone-900/80 border border-stone-800 rounded-2xl`
- **输入框**：`bg-stone-950 border-stone-700 focus:border-amber-500`

## 页面壳

统一 `PageShell`：深色顶栏 + 琥珀色返回链 + 内容区 max-w-2xl。

## AI 决策记录

| 决策点 | 选择 | 依据 |
|--------|------|------|
| 整体调性 | 深色暖琥珀 | 直播/街头感，区别于泛恋爱粉紫 UI |
| 不对标 | 官方小程序像素级复刻 | 无设计稿；独立 Web 品牌 |
| 图标 | 暂不用 emoji 装饰 | 保持直给文字风 |
