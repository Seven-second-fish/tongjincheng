# [T-021] Web 情境工作台与三页串联 — 构思落盘 [FE]

- 任务：**T-021**
- 端：**FE**
- 关联 UID：[UID-006](../requirements/ui/UID-006-情境工作台.md)
- 关联 REQ：REQ-007

## 一、需求理解

- `lib/situation.ts` + `SituationProvider` / `SituationBar`
- 三页顶栏挂载；chat/reply API 带 situation
- 复盘 CTA 写入 lastReview 并跳转 reply，预填字段

## 二、核心流程

1. sessionStorage key `tj_case`
2. review.goReply → set lastReview + partnerMessage 推断
3. reply onLoad 读取 from=review 自动填

## 三、AC

AC-007-03, AC-007-06
