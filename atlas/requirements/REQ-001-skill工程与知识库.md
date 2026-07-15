# [REQ-001] Skill 工程与知识库

- 版本：1.0
- 创建时间：2026-07-13
- 状态：草稿
- 关联：无（Web 侧 REQ-002~004 共用本 Skill 认知框架）
- 来源参考：[hotcoffeeshake/tong-jincheng-skill](https://github.com/hotcoffeeshake/tong-jincheng-skill)

## 业务价值与用户角色

- **目标用户**：Cursor/Claude Code 使用者、本项目二次开发者
- **业务价值**：将上游 `tong-jincheng-skill` 工程化到本仓库，形成可安装、可维护、与 Web 共享知识库的 Skill 包；保证「童锦程视角」在 AI 工具链中可稳定触发

## 用户故事

作为 **开发者**，我想在本仓库根目录拥有符合 skills.sh 规范的 Skill 包（含 `SKILL.md` 与 `references/research/`），以便通过 `npx skills add` 或 Cursor 技能目录安装，并在 Web 后端复用同一套心智模型与素材。

作为 **AI 助手使用者**，我想用触发词（童锦程 / 深情祖师爷 / 景辰怎么看）激活 Skill，以便获得基于 5 心智模型 + 9 条启发式的关系分析，而非复读语录。

---

## 验收标准（AC）

| AC ID | 场景 | Given | When | Then（可断言） | AC 测试方法 | 状态 |
|-------|------|-------|------|----------------|--------------|------|
| AC-001-01 | Skill 文件齐全 | 仓库已克隆 | 检查根目录结构 | 存在 `SKILL.md`；存在 `references/research/` 下 6 个调研文件（01~06） | 文件存在性检查 | ⬜ |
| AC-001-02 | 触发词声明 | SKILL.md 可读 | 读取 frontmatter description | 含触发词：童锦程、深情祖师爷、用童锦程的方式、从童锦程视角、景辰怎么看 | 文本断言 | ⬜ |
| AC-001-03 | 心智模型完整 | SKILL.md 可读 | 检索核心章节 | 含 5 个心智模型与 9 条决策启发式（与上游语义一致，允许本地化措辞） | 文本断言 | ⬜ |
| AC-001-04 | 可安装性 | 项目根为 skill 包 | 执行 `npx skills add .` 或等价本地安装 | 安装成功无报错；Skill 名 `tong-jincheng-perspective` 可识别 | 安装 smoke | ⬜ |
| AC-001-05 | 诚实边界 | SKILL.md 可读 | 检索局限说明 | 声明商业决策数据不足、非本人替代等边界（与上游一致） | 文本断言 | ⬜ |
| AC-001-06 | 许可证 | 仓库根目录 | 检查 LICENSE | MIT 许可证文件存在 | 文件检查 | ⬜ |

## BDD 验收场景

### 场景1：Skill 结构完整 → AC-001-01
**Given** 项目位于 `D:\Projects\Demo\tongjincheng`
**When** 开发者列出 Skill 相关文件
**Then** `SKILL.md` 与 `references/research/*.md` 均存在且非空

### 场景2：触发词激活 → AC-001-02
**Given** Cursor 已加载本 Skill
**When** 用户输入「用童锦程的方式分析这段关系」
**Then** Agent 以童锦程第一人称、口语化风格回应，并应用吸引力/给台阶/人性不可考验等模型

## 界面描述

无 UI（Skill 为 AI 工具链产物，非终端页面）。

## 非功能需求

- **可维护性**：上游 skill 更新时，可通过对比 `_source-skill/` 或 git submodule 增量同步（humanTodo 可选）
- **一致性**：Web 后端 Prompt/系统指令须与 SKILL.md 核心模型对齐，避免 Web 与 Skill 两套人格漂移

## 版本历史

| 版本 | 日期 | 变更人 | 变更说明 |
|------|------|--------|----------|
| 1.0 | 2026-07-13 | Agent | 初稿 |
