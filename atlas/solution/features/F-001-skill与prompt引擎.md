# [F-001] Skill 与 Prompt 引擎

- 关联 REQ：REQ-001
- 优先级：P0
- **暴露面**：无
- depends_on：F-000

## 说明

将 `_source-skill/` 内容迁移至仓库根（`SKILL.md`、`references/research/`、`LICENSE`）；实现 Prompt 加载器，为 Web API 构建童锦程 system prompt（含 5 模型 + 9 启发式摘要 + 诚实边界）。

## 边界

**本功能做**：文件迁移、Skill 可安装结构、Prompt 构建函数、单元测试（Prompt 含关键触发词/模型名）  
**本功能不做**：修改 upstream 调研原文语义、Web 路由  
**模块约束**：Prompt 文本单一来源 `SKILL.md`，禁止在 FE 硬编码人格

## 验收要点

- AC-001-01 ~ AC-001-06 文件与内容检查
- Given SKILL.md When buildSystemPrompt() Then 返回非空且含「吸引力」「给台阶」等关键词
