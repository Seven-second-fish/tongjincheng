# [T-018] Situation DTO + Prompt 注入 — 构思落盘 [BE]

- 任务：**T-018**
- 端：**BE**
- 功能：[F-007](../solution/features/F-007-情境打通与教练输出.md)
- 契约：[API-001](../solution/contracts/API-001-对话咨询.md) / [API-003](../solution/contracts/API-003-回复建议.md)
- 关联 REQ：REQ-007
- depends_on：—

## 一、需求理解

- **核心目标**：`CaseSituation` 进入 shared；prompt 层可格式化注入；chat / reply 路由接收 `situation`。
- **必须满足**：空 situation 行为与旧版一致；注入文本简洁。
- **明确不做**：持久化、复盘 multipart 必填 situation（选填即可，本任务以 chat/reply JSON 为主）。

## 二、数据模型

```ts
interface CaseSituation {
  stage?: string | null;
  goal?: string | null;
  notes?: string | null;
}
```

## 三、核心流程

1. `packages/shared` 导出 `CaseSituation`
2. `formatSituationBlock(s)` → `【当前关系情境】…` 或空串
3. `chat`：有 situation 时更新/重写 system 后半段，或在首条 user 前注入（实现选：每次请求把 block 合并进 system 的可替换段）
4. `reply`：user prompt 拼 situation block

## 四、AC

AC-007-01（situation 注入 chat 不崩）
