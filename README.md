<div align="center">

# LifeOS

**本地优先的个人数字化控制台 | Local-First Personal Digital Dashboard**

[![CI](https://github.com/149135/lifeos/actions/workflows/ci.yml/badge.svg)](https://github.com/149135/lifeos/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-v2.0.0-3B5BDB?style=flat-square)](./src/config/changelog.ts)
[![License: MIT](https://img.shields.io/badge/License-MIT-12B886?style=flat-square)](./LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**简体中文** · [English](./README_EN.md) · [在线预览 Demo](https://149135.github.io/lifeos/)

</div>

---

## 项目简介

**LifeOS** 是一款面向个人知识工作者与开发者的**本地优先（Local-First）数字化控制台**。它将**生活、工作、学习、能力、理财**五大核心领域聚合在同一套克制、低噪音的设计系统中，无需搭建后端或注册账号，所有数据持久化保存在本地 `localStorage` 并支持完整 JSON 备份与跨版本无损迁移。

### 界面预览

| 浅色模式 · 总览控制台 (Light) | 深色模式 · 总览控制台 (Dark) |
| :---: | :---: |
| ![LifeOS v2.0 Light Overview](./docs/screenshots/overview-light.png) | ![LifeOS v2.0 Dark Overview](./docs/screenshots/overview-dark.png) |

<details>
<summary>查看更多界面截图（V2.0 更新日志与路线图）</summary>

![LifeOS v2.0 Changelog](./docs/screenshots/changelog.png)

</details>

---

## 核心特性

- **实时总览控制台（`/`）**：4 大核心 KPI（今日任务完成率、本周学习时长、本月结余、习惯连续打卡）与五大模块图表均由 Zustand Store 实时动态计算，零硬编码。
- **AI 智能洞察与周报（`/ai-report`）**：内置可扩展的本地规则引擎（[aiInsightEngine.ts](./src/utils/aiInsightEngine.ts)），基于学习同比、餐饮/月度预算、高优待办与作息数据自动生成提醒，并预留后续大模型 API 接入接口。
- **目标 OKR & 自定义拖拽布局**：总览页内置年度 OKR 进度滑块编辑；全部 7 张模块卡片支持**原生拖拽排序**与右上角 `⋯` **隐藏/恢复**，布局偏好持久保存本地。
- **五大深度模块工作台**（全量支持新增 / 编辑 / 删除 / 筛选，与总览双向实时联动）：
  - **生活（`/life`）**：今日睡眠/步数/快捷 `+250ml` 饮水/心情体征、每周习惯矩阵直接点击勾选、近 30 天睡眠运动趋势图与日记随笔。
  - **工作（`/work`）**：多项目标签切换、**4 列看板原生拖拽流转状态**（待办 / 进行中 / 待审核 / 已完成）、列表双视图、本周工时统计与复盘。
  - **学习（`/study`）**：全年学习日历热力图、课程书单进度追踪、学习打卡流水、今日计划勾选与可点击筛选笔记的知识标签云。
  - **能力（`/skill`）**：本月 vs 上季度双层六维能力雷达图、分类技能树（支持一键 `+2%` 练习联动雷达分）、证书徽章墙与成长里程碑时间线。
  - **理财（`/finance`）**：总资产 / 负债 / 净资产 / 储蓄率全景、12 个月净值趋势图、资产配置环形图、**按月份/分类/类型/账户筛选的收支流水表**以及分类预算超支预警。
- **深色模式与零闪烁切换**：基于 Tailwind `dark` 类与语义化 CSS 变量，内置首屏预加载脚本避免冷启动白屏闪烁。
- **本地优先架构与版本迁移（Schema v2）**：支持 **JSON 一键导出 / 拖拽导入备份**（[SettingsPage.tsx](./src/pages/SettingsPage.tsx)），并内置完整的 `v1 → v2` 数据迁移函数（[migrations.ts](./src/store/migrations.ts)），升级不丢旧数据。
- **版本更新日志与首次发布引导（`/changelog`）**：版本配置集中维护于 [changelog.ts](./src/config/changelog.ts)，提供版本时间线、三列路线图看板及版本升级首次进入引导弹窗。

---

## 技术栈

| 类别 | 选型 |
| :--- | :--- |
| 前端框架 | React 18 + TypeScript 5 + Vite 5 |
| 样式与主题 | Tailwind CSS 3 (`darkMode: 'class'`) + 语义化 CSS Variables ([DESIGN.md](./DESIGN.md)) |
| 路由管理 | React Router v6 |
| 状态与持久化 | Zustand v5 (`persist` 中间件 + Schema v2 版本迁移) |
| 数据可视化 | Recharts 2 |
| 图标库 | Lucide React |

---

## 快速开始

### 环境要求
- Node.js `>= 18.0.0`（推荐 Node 20 LTS）
- npm `>= 9.0.0`

### 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/149135/lifeos.git
cd lifeos

# 2. 安装依赖
npm install

# 3. 启动开发服务器（默认 http://localhost:5173）
npm run dev
```

### 常用命令

```bash
npm run dev        # 启动本地开发环境
npm run typecheck  # 执行 TypeScript 严格类型检查 (tsc --noEmit)
npm run build      # 类型检查并构建生产产物 (dist/)
npm run preview    # 本地预览生产构建结果
```

---

## 项目结构

```text
├── .github/workflows/       # GitHub Actions CI 自动校验 & GitHub Pages 自动部署
├── docs/screenshots/        # README 预览截图
├── src/
│   ├── components/
│   │   ├── common/          # 通用弹窗组件
│   │   ├── layout/          # 顶部栏、等高吸附侧边栏、页脚与布局壳
│   │   ├── modals/          # 「+ 快速记录」弹窗 & ⌘K 全局搜索面板
│   │   └── overview/        # 总览 KPI、AI 洞察、OKR、五大模块卡片与引导气泡
│   ├── config/
│   │   └── changelog.ts     # 版本号、更新日志与路线图单一数据源
│   ├── data/
│   │   └── mockData.ts      # 首次启动内置中文示例数据集
│   ├── hooks/               # 实时仪表盘聚合计算 Hook & 主题/快捷键同步
│   ├── pages/               # 总览、生活、工作、学习、能力、理财、AI 周报、更新日志、设置
│   ├── store/               # 6 个持久化 Zustand Store + schema.ts + v1→v2 migrations.ts
│   ├── types/               # 全局领域 TypeScript 类型定义
│   └── utils/               # 本地规则引擎 AI 洞察 & JSON 导入导出备份工具
├── DESIGN.md                # 完整设计系统规范（浅色/深色色彩、字号、间距令牌）
└── package.json
```

---

## 隐私与本地数据安全

LifeOS 默认 **不向任何第三方服务器上传你的个人数据**。所有任务、日记、学习笔记与财务流水均存储在你本地浏览器的 `localStorage` 中。你可以随时在 **「设置 → 数据备份与迁移」** 导出完整 JSON 文件进行离线备份或跨设备恢复。

---

## 参与贡献

欢迎提交 Issue 报告问题、提出新功能建议或直接发起 Pull Request！提交前请阅读 [贡献指南 (CONTRIBUTING.md)](./CONTRIBUTING.md)。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
