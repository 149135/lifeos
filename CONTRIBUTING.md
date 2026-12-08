# Contributing to LifeOS / 参与贡献指南

感谢你对 **LifeOS** 的关注！欢迎通过提交 Issue 或 Pull Request 一起打磨这套本地优先的个人数字化控制台。

Thank you for your interest in contributing to **LifeOS**! Bug reports, feature suggestions, documentation improvements, and pull requests are all welcome.

---

## 开发规范 / Development Guidelines

1. **保持设计系统一致 / Follow `DESIGN.md` Tokens**
   - 所有界面配色、字号、圆角和间距均统一使用 [DESIGN.md](./DESIGN.md) 与 [src/index.css](./src/index.css) 中定义的语义变量及 Tailwind 主题类，确保浅色（Light）与深色（Dark）双模式对比度达标。
2. **本地优先与数据迁移 / Local-First & Schema Safety**
   - 修改持久化 Store 结构时，请同步更新 [src/store/schema.ts](./src/store/schema.ts) 与 [src/store/migrations.ts](./src/store/migrations.ts)，确保旧版本 `localStorage` 数据与 JSON 备份可无损迁移。
3. **提交前本地校验 / Pre-PR Checks**
   ```bash
   npm install
   npm run typecheck
   npm run build
   ```
   确保 TypeScript 类型检查与 Vite 生产构建零报错。

---

## 提交流程 / Pull Request Workflow

1. Fork 本仓库并从 `main` 创建特性分支（如 `feat/llm-api-settings` 或 `fix/finance-filter`）。
2. 提交清晰的 Commit 信息（推荐 Conventional Commits：`feat:`、`fix:`、`docs:`、`refactor:`、`chore:`）。
3. 发起 Pull Request，并在描述中说明改动背景、测试步骤与界面截图（如涉及 UI 改动）。
