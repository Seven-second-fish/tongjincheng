# [T-019] 回复 reviewContext + style — 构思落盘 [BE]

- 任务：**T-019**
- 端：**BE**
- 功能：[F-007](../solution/features/F-007-情境打通与教练输出.md)
- 关联 REQ：REQ-007

## 一、需求理解

- 扩展 `ReplyRequest`：`reviewContext`、`style`
- prompt 明确：优先消化复盘问题点与建议；按风格生成 2~3 条

## 二、核心流程

1. shared 类型
2. `buildReplySystemPrompt(style?)` 附加风格指令
3. user prompt 拼接 reviewContext JSON 摘要
4. 测试：带 reviewContext + style 的 inject 200

## 三、AC

AC-007-02, AC-007-05
