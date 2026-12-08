/**
 * LifeOS 版本更新日志与产品路线图统一配置
 * 顶部导航徽标、页脚版本号、更新日志页及首次进入引导卡片均从此处读取。
 */

export interface ChangelogEntry {
  readonly title: string;
  readonly description: string;
}

export interface ChangelogRelease {
  readonly version: string; // e.g. 'v2.0'
  readonly semver: string; // e.g. 'v2.0.0'
  readonly releaseDate: string; // e.g. '2026年12月08日'
  readonly isCurrent?: boolean;
  readonly summary: string;
  readonly bannerTitle?: string;
  readonly bannerHighlight?: string;
  readonly onboardingBullets?: ReadonlyArray<string>;
  readonly features: ReadonlyArray<ChangelogEntry>;
  readonly improvements: ReadonlyArray<ChangelogEntry>;
  readonly fixes: ReadonlyArray<ChangelogEntry>;
}

export type RoadmapStatus = 'planned' | 'in_progress' | 'shipped';

export interface RoadmapItem {
  readonly id: string;
  readonly status: RoadmapStatus;
  readonly tag: string;
  readonly title: string;
  readonly progress?: number; // 0-100 for in_progress items
}

export const CHANGELOG_RELEASES: ReadonlyArray<ChangelogRelease> = [
  {
    version: 'v2.0',
    semver: 'v2.0.0',
    releaseDate: '2026年12月08日',
    isCurrent: true,
    summary: '全新 2.0 深度工作台、AI 智能洞察、OKR 目标追踪与自定义拖拽布局',
    bannerTitle: 'LifeOS 2.0 已发布',
    bannerHighlight:
      '全新五大模块深度工作台、AI 智能洞察、OKR 目标追踪与模块拖拽排序现已全面上线，助你更从容地掌控生活与成长节奏。',
    onboardingBullets: [
      '新增 AI 智能洞察卡片与规则引擎分析',
      '全新目标 OKR 进度追踪与快捷编辑',
      '模块卡片支持右上角 ⋯ 隐藏与拖拽排序，布局持久化到本地',
      '支持深色模式切换与 v1 → v2 本地数据无损迁移',
    ],
    features: [
      {
        title: 'AI 智能洞察与周报规则引擎',
        description:
          '基于本地任务、学习时长、餐饮及月度预算、习惯连续打卡数据实时生成洞察与行动建议，并预留大模型 API 扩展接口。',
      },
      {
        title: '目标 OKR 追踪与卡片自定义布局',
        description:
          '总览页新增年度目标 OKR 模块，支持直接调整关键结果进度；所有模块卡片均支持隐藏与拖拽排序，偏好自动保存本地。',
      },
      {
        title: '深色模式（Dark Mode）全量适配',
        description:
          '基于 Tailwind dark 类实现深墨蓝灰护眼配色，五大模块识别色同步提亮优化对比度，主题偏好持久保存在本地。',
      },
      {
        title: '版本更新日志与 Schema v1 → v2 数据迁移',
        description:
          '新增版本时间线与路线图看板；数据底座升级至 Schema v2，自动无损迁移旧版本本地数据并支持 JSON 导出导入。',
      },
    ],
    improvements: [
      {
        title: '排版与等宽数字精度提升',
        description:
          '全站统一 Noto Sans SC + Inter 等宽数字对齐（tabular-nums），KPI、金额与百分比对比一目了然。',
      },
      {
        title: '图表矢量渲染与交互提速',
        description:
          '统一浅色与深色语义 CSS 变量驱动 Recharts 柱状图、雷达图、环形图与趋势折线，切换主题即时响应。',
      },
      {
        title: '快捷记录与全局搜索动线精简',
        description:
          '顶部「+ 快速记录」与 ⌘K 搜索面板联动全站数据层，高频任务/记账/打卡 3 秒内即可录入并刷新总览。',
      },
    ],
    fixes: [
      {
        title: '修复深色主题冷启动初始加载闪烁',
        description:
          '在首屏渲染前预读本地主题偏好并同步 html.dark 类，避免深色模式下刷新页面出现白屏闪动。',
      },
      {
        title: '修复理财跨月预算与折线图描边偏差',
        description:
          '修正按月份筛选收支时的预算汇总逻辑，以及折线图左边界标签裁切和主题变量描边映射问题。',
      },
      {
        title: '修复习惯连续打卡跨习惯去重统计误差',
        description:
          '统一每日打卡聚合口径，确保生活详情页每周矩阵与总览 12 周热力图及连胜天数完全一致。',
      },
    ],
  },
  {
    version: 'v1.1',
    semver: 'v1.1.0',
    releaseDate: '2026年11月20日',
    summary: '补全生活、工作、学习、能力、理财五大模块详情页',
    features: [
      {
        title: '工作模块四列拖拽看板',
        description:
          '新增待办/进行中/待审核/已完成多项目看板与列表视图切换，支持拖拽流转状态、周工时统计与本周复盘。',
      },
      {
        title: '生活、学习、能力、理财深度工作台',
        description:
          '上线每周习惯点击打卡、全年学习热力图与标签云、六维雷达技能树、资产净值趋势与多维流水筛选。',
      },
      {
        title: '设置页 JSON 数据备份与恢复',
        description:
          '支持一键导出全站 JSON 快照及拖拽上传校验恢复，保障个人本地数据安全迁移。',
      },
    ],
    improvements: [
      {
        title: '侧边栏全高对齐与滚动吸附优化',
        description:
          '重构侧边导航外层轨道与内部 sticky 布局，在长页面下左右底部自然齐平且导航始终触手可及。',
      },
    ],
    fixes: [
      {
        title: '修复窄屏操作按钮折行问题',
        description:
          '为页面头部操作组补充不换行与收缩保护，避免中等宽度视口下按钮文字折行错位。',
      },
    ],
  },
  {
    version: 'v1.0',
    semver: 'v1.0.0',
    releaseDate: '2026年10月15日',
    summary: '个人数字化控制台首个正式版本发布',
    features: [
      {
        title: 'LifeOS 总览控制台与五大核心领域聚合',
        description:
          '构建统一设计系统（DESIGN.md）、顶部栏、左侧导航栏与实时计算的四大核心 KPI 及五模块概览卡片。',
      },
      {
        title: '本地优先 Zustand 持久化架构',
        description:
          '建立独立模块 Store 与 Schema 版本迁移底座，实现无需后端依赖的离线可用体验。',
      },
    ],
    improvements: [
      {
        title: '纸质白低视觉噪音设计体系',
        description:
          '采用 1px 柔和描边、8px 基准网格与克制的色彩层级，让高密度数据浏览保持轻量舒适。',
      },
    ],
    fixes: [
      {
        title: '初始化示例数据与边界空状态兜底',
        description:
          '完善首次启动自动注入示例数据与零记录时的图表空态展示逻辑。',
      },
    ],
  },
];

export const CURRENT_RELEASE: ChangelogRelease =
  CHANGELOG_RELEASES.find((r) => r.isCurrent) ?? CHANGELOG_RELEASES[0];

export const CURRENT_VERSION: string = CURRENT_RELEASE.version;
export const CURRENT_SEMVER: string = CURRENT_RELEASE.semver;

export const INITIAL_ROADMAP_ITEMS: ReadonlyArray<RoadmapItem> = [
  // 计划中
  {
    id: 'rm-plan-1',
    status: 'planned',
    tag: '移动端 · 预计 2027 Q1',
    title: '移动端 PWA 与离线同步支持',
  },
  {
    id: 'rm-plan-2',
    status: 'planned',
    tag: '数据洞察 · 预计 2027 Q1',
    title: '年度个人数字化复盘报告自动生成',
  },
  {
    id: 'rm-plan-3',
    status: 'planned',
    tag: 'AI 接入 · 预计 2027 Q2',
    title: '自定义大模型 API Key 接入深度周报分析',
  },
  // 开发中
  {
    id: 'rm-wip-1',
    status: 'in_progress',
    tag: 'AI 助理',
    title: '语音快捷录入与智能分类归档',
    progress: 65,
  },
  {
    id: 'rm-wip-2',
    status: 'in_progress',
    tag: '主题外观',
    title: '自定义强调色与高对比度无障碍主题',
    progress: 80,
  },
  {
    id: 'rm-wip-3',
    status: 'in_progress',
    tag: '日程联动',
    title: 'Google / Apple 日历双向日程同步',
    progress: 40,
  },
  // 已上线
  {
    id: 'rm-done-1',
    status: 'shipped',
    tag: 'v2.0 · 已发布 ✓',
    title: 'AI 智能洞察、OKR 模块与卡片拖拽排序',
  },
  {
    id: 'rm-done-2',
    status: 'shipped',
    tag: 'v1.1 · 已发布 ✓',
    title: '五大核心模块详情页与 JSON 备份迁移',
  },
  {
    id: 'rm-done-3',
    status: 'shipped',
    tag: 'v1.0 · 已发布 ✓',
    title: 'LifeOS 统一设计系统与总览控制台',
  },
];
