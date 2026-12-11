import type {
  AssetAccount,
  CategoryBudgets,
  DailyHealthRecord,
  FinanceTransaction,
  HabitItem,
  HealthTrendPoint,
  JournalEntry,
  OkrObjective,
  SkillCertificate,
  SkillDimension,
  SkillMilestone,
  SkillTreeNode,
  StudyItem,
  StudyLog,
  StudyNote,
  StudyPlanItem,
  WorkHourDay,
  WorkProject,
  WorkTask,
} from '../types/lifeos';
import { getShanghaiDateISO, getShanghaiOffsetDateISO } from '../utils/dateTime';

export function formatDateISO(date: Date): string {
  return getShanghaiDateISO(date);
}

export function getOffsetDateISO(daysAgo: number): string {
  return getShanghaiOffsetDateISO(daysAgo);
}

export function getFutureDateISO(daysAhead: number): string {
  return getShanghaiOffsetDateISO(-daysAhead);
}

export function getPrevMonthDateISO(dayOfMonth: number): string {
  const todayISO = getShanghaiDateISO();
  const [y, m] = todayISO.split('-').map(Number);
  const prevMonth = m === 1 ? 12 : m - 1;
  const prevYear = m === 1 ? y - 1 : y;
  const clampedDay = Math.min(dayOfMonth, 28);
  return `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

const today = getOffsetDateISO(0);
const yesterday = getOffsetDateISO(1);

// Deterministic Mulberry32 PRNG for natural-looking initial seed distributions
function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate natural 12-week (84 days) habit completion dates up to today (never future dates)
function buildHabitDates(streakDays: number, seed: number): string[] {
  const rand = createSeededRandom(seed);
  const dates: string[] = [];
  for (let i = 0; i < streakDays; i += 1) {
    dates.push(getOffsetDateISO(i));
  }
  for (let i = streakDays + 1; i < 84; i += 1) {
    // Natural occasional rest gaps (plus day 23 rest day so initial streak starts realistically)
    if (i === 23) continue;
    if (rand() < 0.66) {
      dates.push(getOffsetDateISO(i));
    }
  }
  return dates;
}

// ==================== Work Seed ====================
export const INITIAL_TASKS: WorkTask[] = [
  {
    id: 'task-1',
    title: '产品架构评审',
    priority: 'P0',
    status: 'done',
    dueTime: '10:30',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: true,
    subtasksDone: 5,
    subtasksTotal: 5,
    createdAt: `${today}T08:15:00+08:00`,
    completedAt: `${today}T10:30:00+08:00`,
  },
  {
    id: 'task-2',
    title: '完成 API 接口联调与数据层校验',
    priority: 'P1',
    status: 'done',
    dueTime: '14:20',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: true,
    subtasksDone: 3,
    subtasksTotal: 3,
    createdAt: `${today}T09:00:00+08:00`,
    completedAt: `${today}T14:20:00+08:00`,
  },
  {
    id: 'task-3',
    title: '实现理财模块收支流水多维筛选',
    priority: 'P0',
    status: 'in_progress',
    dueTime: '18:00',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: false,
    subtasksDone: 3,
    subtasksTotal: 4,
    description: '支持按月份、收支分类、账户与关键词组合筛选，联动月度预算计算。',
    createdAt: `${today}T09:30:00+08:00`,
  },
  {
    id: 'task-4',
    title: '重构 Design Tokens 色彩变量表',
    priority: 'P1',
    status: 'review',
    dueTime: '19:30',
    dueDate: today,
    projectId: 'proj-ds',
    completed: false,
    subtasksDone: 4,
    subtasksTotal: 4,
    description: '统一浅色与深色两套语义化变量，校验无障碍对比度。',
    createdAt: `${today}T10:00:00+08:00`,
  },
  {
    id: 'task-5',
    title: '整理 V2.0 总览控制台交互验收清单',
    priority: 'P1',
    status: 'done',
    dueTime: '11:00',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: true,
    subtasksDone: 4,
    subtasksTotal: 4,
    createdAt: `${today}T08:30:00+08:00`,
    completedAt: `${today}T11:00:00+08:00`,
  },
  {
    id: 'task-6',
    title: '核对本周数据统计指标口径',
    priority: 'P2',
    status: 'done',
    dueTime: '12:00',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: true,
    subtasksDone: 2,
    subtasksTotal: 2,
    createdAt: `${today}T08:40:00+08:00`,
    completedAt: `${today}T12:00:00+08:00`,
  },
  {
    id: 'task-7',
    title: '同步 Design System 语义色板变量',
    priority: 'P1',
    status: 'done',
    dueTime: '13:30',
    dueDate: today,
    projectId: 'proj-ds',
    completed: true,
    subtasksDone: 3,
    subtasksTotal: 3,
    createdAt: `${today}T08:45:00+08:00`,
    completedAt: `${today}T13:30:00+08:00`,
  },
  {
    id: 'task-8',
    title: '补充本地数据备份与恢复用例',
    priority: 'P2',
    status: 'done',
    dueTime: '15:10',
    dueDate: today,
    projectId: 'proj-lifeos',
    completed: true,
    subtasksDone: 2,
    subtasksTotal: 2,
    createdAt: `${today}T08:50:00+08:00`,
    completedAt: `${today}T15:10:00+08:00`,
  },
  {
    id: 'task-9',
    title: '梳理下周迭代排期与里程碑',
    priority: 'P2',
    status: 'done',
    dueTime: '16:00',
    dueDate: today,
    projectId: 'proj-ds',
    completed: true,
    subtasksDone: 2,
    subtasksTotal: 2,
    createdAt: `${today}T09:05:00+08:00`,
    completedAt: `${today}T16:00:00+08:00`,
  },
  // Upcoming Kanban tasks
  {
    id: 'task-10',
    title: '编写移动端响应式断点规范',
    priority: 'P1',
    status: 'todo',
    dueTime: '17:00',
    dueDate: getFutureDateISO(2),
    projectId: 'proj-ds',
    completed: false,
    subtasksDone: 1,
    subtasksTotal: 4,
    createdAt: `${yesterday}T14:00:00+08:00`,
  },
  {
    id: 'task-11',
    title: '统一全局快捷键 ⌘K 命令面板',
    priority: 'P1',
    status: 'in_progress',
    dueTime: '18:00',
    dueDate: getFutureDateISO(1),
    projectId: 'proj-lifeos',
    completed: false,
    subtasksDone: 2,
    subtasksTotal: 3,
    createdAt: `${yesterday}T15:30:00+08:00`,
  },
  {
    id: 'task-12',
    title: '梳理第三方 OAuth 回调安全文档',
    priority: 'P2',
    status: 'todo',
    dueTime: '16:00',
    dueDate: getFutureDateISO(4),
    projectId: 'proj-arch',
    completed: false,
    subtasksDone: 0,
    subtasksTotal: 3,
    createdAt: `${yesterday}T16:10:00+08:00`,
  },
  {
    id: 'task-13',
    title: '修复暗色模式下边框对比度异常',
    priority: 'P0',
    status: 'review',
    dueTime: '17:30',
    dueDate: getFutureDateISO(1),
    projectId: 'proj-ds',
    completed: false,
    subtasksDone: 2,
    subtasksTotal: 2,
    createdAt: `${yesterday}T17:00:00+08:00`,
  },
  {
    id: 'task-14',
    title: '优化学习热力图大数据渲染帧率',
    priority: 'P1',
    status: 'todo',
    dueTime: '18:30',
    dueDate: getFutureDateISO(3),
    projectId: 'proj-arch',
    completed: false,
    subtasksDone: 1,
    subtasksTotal: 2,
    createdAt: `${yesterday}T18:20:00+08:00`,
  },
];

// Dynamically calculate initial project progress from INITIAL_TASKS (zero hardcoded percentages)
function buildInitialProjects(): WorkProject[] {
  const baseProjects: Array<Omit<WorkProject, 'progress' | 'status'>> = [
    { id: 'proj-lifeos', name: 'LifeOS 客户端 V2.0', milestoneDaysLeft: 5 },
    { id: 'proj-ds', name: 'Design System 2.0', milestoneDaysLeft: 12 },
    { id: 'proj-arch', name: '核心架构重构', milestoneDaysLeft: 18 },
  ];
  return baseProjects.map((proj) => {
    const projectTasks = INITIAL_TASKS.filter((t) => t.projectId === proj.id);
    const doneCount = projectTasks.filter((t) => t.completed || t.status === 'done').length;
    const progress =
      projectTasks.length > 0 ? Math.round((doneCount / projectTasks.length) * 100) : 0;
    return {
      ...proj,
      progress,
      status: progress === 100 && projectTasks.length > 0 ? 'completed' : 'active',
    };
  });
}

export const INITIAL_PROJECTS: WorkProject[] = buildInitialProjects();

export const INITIAL_WORK_HOURS: WorkHourDay[] = [
  { day: '一', hours: 6.5, category: '研发编码' },
  { day: '二', hours: 8.0, category: '研发编码' },
  { day: '三', hours: 5.5, category: '评审沟通' },
  { day: '四', hours: 9.0, category: '研发编码' },
  { day: '五', hours: 5.5, category: '文档规划' },
  { day: '六', hours: 0, category: '研发编码' },
  { day: '日', hours: 0, category: '文档规划' },
];

export const INITIAL_WEEKLY_REVIEW =
  '1. 核心进展：完成 LifeOS 五大模块详情页与统一数据底座联调。\n2. 待优化项：看板拖拽与多维筛选的交互反馈需保持丝滑响应。\n3. 下周重点：完善数据导入导出备份方案并推进自动化回归校验。';

export const INITIAL_OKRS: OkrObjective[] = [
  {
    id: 'okr-2026',
    code: 'O1',
    period: '2026 年度目标',
    title: '构建高质量个人数字化系统并实现技术跃迁',
    keyResults: [
      {
        id: 'kr-1',
        code: 'KR1',
        title: '完成 LifeOS 核心模块落地与联调',
        current: 85,
        target: 100,
        unit: '%',
        moduleColor: 'work',
      },
      {
        id: 'kr-2',
        code: 'KR2',
        title: '全年深度阅读 24 本专业书籍并沉淀笔记',
        current: 18,
        target: 24,
        unit: '本',
        moduleColor: 'study',
      },
      {
        id: 'kr-3',
        code: 'KR3',
        title: '月度储蓄率稳定 40%+ 且坚持每周运动',
        current: 56,
        target: 100,
        unit: '%',
        moduleColor: 'life',
      },
    ],
  },
];

// ==================== Study Seed ====================
export const INITIAL_STUDY_ITEMS: StudyItem[] = [
  {
    id: 'study-item-1',
    title: '《Designing Data-Intensive Applications》',
    description: 'DDIA 核心架构原理与数据存储设计',
    type: 'book',
    progress: 68,
    totalUnits: 12,
    completedUnits: 8,
    lastStudiedAt: `${today} 12:15`,
  },
  {
    id: 'study-item-2',
    title: '《Advanced TypeScript 实战》',
    description: '类型体操、条件类型与高级模式推断',
    type: 'course',
    progress: 42,
    totalUnits: 24,
    completedUnits: 10,
    lastStudiedAt: `${yesterday} 21:00`,
  },
  {
    id: 'study-item-3',
    title: '《深入理解计算机系统 CSAPP》',
    description: '底层汇编、虚拟内存与程序性能优化',
    type: 'book',
    progress: 85,
    totalUnits: 12,
    completedUnits: 10,
    lastStudiedAt: `${getOffsetDateISO(3)} 20:40`,
  },
  {
    id: 'study-item-4',
    title: '《系统架构设计方法论》',
    description: '高并发、高可用与微服务演进策略',
    type: 'course',
    progress: 30,
    totalUnits: 20,
    completedUnits: 6,
    lastStudiedAt: `${getOffsetDateISO(6)} 19:20`,
  },
  {
    id: 'study-item-5',
    title: '《深入浅出 React 源码》',
    description: 'React Fiber 架构与 Hooks 调度原理',
    type: 'book',
    progress: 54,
    totalUnits: 10,
    completedUnits: 5,
    lastStudiedAt: `${getOffsetDateISO(2)} 21:15`,
  },
  {
    id: 'study-item-6',
    title: '《高效能人士的七个习惯》',
    description: '个人效能提升与系统思维转变',
    type: 'course',
    progress: 100,
    totalUnits: 14,
    completedUnits: 14,
    lastStudiedAt: `${yesterday} 16:30`,
  },
];

// Generate a natural, realistic year of StudyLog records so the annual heatmap is 100% log-driven
function buildInitialStudyLogs(): StudyLog[] {
  // Recent 14 days kept crisp & balanced (last 7d = 12.5h, prev 7d = 10.6h -> +18% WoW)
  const recentLogs: StudyLog[] = [
    { id: 'sl-1', topic: 'DDIA 第5章：主从复制与一致性模型', courseId: 'study-item-1', hours: 1.5, date: getOffsetDateISO(0), note: '深入理解主从复制与一致性模型。', tags: ['分布式系统', '数据库内核'], createdAt: `${today}T12:15:00+08:00` },
    { id: 'sl-2', topic: 'Advanced TypeScript 泛型推导', courseId: 'study-item-2', hours: 2.5, date: getOffsetDateISO(1), tags: ['TypeScript'], createdAt: `${getOffsetDateISO(1)}T20:30:00+08:00` },
    { id: 'sl-3', topic: '系统架构与缓存一致性案例', courseId: 'study-item-1', hours: 2.0, date: getOffsetDateISO(2), tags: ['系统架构', '分布式系统'], createdAt: `${getOffsetDateISO(2)}T21:10:00+08:00` },
    { id: 'sl-4', topic: 'DDIA 事务隔离级别精读', courseId: 'study-item-1', hours: 2.5, date: getOffsetDateISO(3), tags: ['数据库内核'], createdAt: `${getOffsetDateISO(3)}T19:45:00+08:00` },
    { id: 'sl-5', topic: 'TypeScript 类型体操实战', courseId: 'study-item-2', hours: 1.0, date: getOffsetDateISO(4), tags: ['TypeScript'], createdAt: `${getOffsetDateISO(4)}T22:00:00+08:00` },
    { id: 'sl-6', topic: 'React 并发渲染机制梳理', courseId: 'study-item-5', hours: 1.8, date: getOffsetDateISO(5), tags: ['React 原理'], createdAt: `${getOffsetDateISO(5)}T20:00:00+08:00` },
    { id: 'sl-7', topic: 'DDIA 存储引擎与 LSM-Tree', courseId: 'study-item-1', hours: 1.2, date: getOffsetDateISO(6), tags: ['数据库内核', '算法与数据结构'], createdAt: `${getOffsetDateISO(6)}T21:30:00+08:00` },
    // Previous week (days 7..13) total 10.6h
    { id: 'sl-prev-1', topic: '数据库索引 B+Tree 原理学习', courseId: 'study-item-1', hours: 3.6, date: getOffsetDateISO(8), tags: ['数据库内核'], createdAt: `${getOffsetDateISO(8)}T20:00:00+08:00` },
    { id: 'sl-prev-2', topic: '前端工程化与构建优化实践', courseId: 'study-item-2', hours: 3.5, date: getOffsetDateISO(10), tags: ['TypeScript', '设计系统'], createdAt: `${getOffsetDateISO(10)}T20:00:00+08:00` },
    { id: 'sl-prev-3', topic: '英语技术原版文档精读', hours: 3.5, date: getOffsetDateISO(12), tags: ['英语阅读'], createdAt: `${getOffsetDateISO(12)}T20:00:00+08:00` },
  ];

  // Historical logs across days 14..363 with natural organic rhythms (clustered streaks + rest days)
  const rand = createSeededRandom(20261210);
  const topicsPool: Array<{ topic: string; courseId?: string; tags: string[] }> = [
    { topic: 'DDIA 分布式共识与 Raft 精读', courseId: 'study-item-1', tags: ['分布式系统', '系统架构'] },
    { topic: 'TypeScript 类型系统进阶练习', courseId: 'study-item-2', tags: ['TypeScript'] },
    { topic: 'CSAPP 缓存局部性与性能优化', courseId: 'study-item-3', tags: ['操作系统', '性能优化'] },
    { topic: '高并发限流与微服务容错设计', courseId: 'study-item-4', tags: ['系统架构'] },
    { topic: 'React Fiber 调度与源码走读', courseId: 'study-item-5', tags: ['React 原理'] },
    { topic: '数据库事务与 MVCC 机制梳理', courseId: 'study-item-1', tags: ['数据库内核'] },
    { topic: '算法刷题与数据结构复盘', tags: ['算法与数据结构'] },
    { topic: '英文技术博客与播客精听', tags: ['英语阅读'] },
  ];
  const hourBuckets = [0.5, 1.0, 1.5, 1.5, 2.0, 2.0, 2.5, 3.0, 3.5];

  const historicalLogs: StudyLog[] = [];
  let momentum = 0.65;

  for (let daysAgo = 14; daysAgo < 364; daysAgo += 1) {
    // Slowly drifting study momentum creates natural busy/relaxed weeks
    if (daysAgo % 7 === 0) {
      momentum = 0.42 + rand() * 0.43; // 42%..85% study probability per week
    }
    const iso = getOffsetDateISO(daysAgo);
    const [y, m, d] = iso.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const isWeekend = dow === 0 || dow === 6;
    const studyProb = Math.min(0.92, momentum + (isWeekend ? 0.12 : 0));

    if (rand() < studyProb) {
      const picked = topicsPool[Math.floor(rand() * topicsPool.length)];
      const rawIdx = Math.floor(rand() * hourBuckets.length);
      const hours = isWeekend
        ? hourBuckets[Math.min(hourBuckets.length - 1, rawIdx + 1)]
        : hourBuckets[rawIdx];
      historicalLogs.push({
        id: `sl-hist-${daysAgo}`,
        topic: picked.topic,
        courseId: picked.courseId,
        hours,
        date: iso,
        tags: picked.tags,
        createdAt: `${iso}T21:00:00+08:00`,
      });
    }
  }

  return [...recentLogs, ...historicalLogs];
}

export const INITIAL_STUDY_LOGS: StudyLog[] = buildInitialStudyLogs();

export const INITIAL_STUDY_PLANS: StudyPlanItem[] = [
  { id: 'sp-1', title: 'DDIA 第 5 章：主从复制原理与同步机制', plannedMinutes: 45, completed: true },
  { id: 'sp-2', title: 'TypeScript 高级类型体操专项练习', plannedMinutes: 30, completed: true },
  { id: 'sp-3', title: 'CSAPP 虚拟内存与页表缓存机制', plannedMinutes: 60, completed: false },
  { id: 'sp-4', title: '微服务架构限流与熔断策略复盘', plannedMinutes: 45, completed: false },
];

export const INITIAL_STUDY_NOTES: StudyNote[] = [
  {
    id: 'sn-1',
    title: '主从复制与一致性模型拆解',
    content: '异步复制可能导致读己之所写不一致，半同步复制在主库宕机时能保证高可用但存在切换延迟权衡。',
    tags: ['分布式系统', '数据库内核'],
    date: today,
    updatedAt: `${today}T12:20:00+08:00`,
  },
  {
    id: 'sn-2',
    title: '条件类型与模板字面量推断',
    content: '利用 infer 关键字在条件类型中提取函数返回值或构造函数参数，配合模板字面量实现精准路由与事件类型校验。',
    tags: ['TypeScript', 'React 原理'],
    date: yesterday,
    updatedAt: `${yesterday}T21:15:00+08:00`,
  },
  {
    id: 'sn-3',
    title: '虚拟内存与页表缓存机制',
    content: 'TLB（Translation Lookaside Buffer）作为页表的硬件缓存，大幅减少了访问主存的次数并提升多级页表命中效率。',
    tags: ['操作系统', '性能优化'],
    date: getOffsetDateISO(3),
    updatedAt: `${getOffsetDateISO(3)}T20:00:00+08:00`,
  },
  {
    id: 'sn-4',
    title: '高并发限流与熔断策略对比',
    content: '令牌桶与漏桶算法在突发流量处理上的差异，以及熔断器半开状态的探测恢复逻辑与降级兜底设计。',
    tags: ['系统架构', '分布式系统'],
    date: getOffsetDateISO(5),
    updatedAt: `${getOffsetDateISO(5)}T22:10:00+08:00`,
  },
];

// ==================== Life Seed ====================
export const INITIAL_HABITS: HabitItem[] = [
  { id: 'habit-1', name: '早起喝温水', completedDates: buildHabitDates(23, 101) },
  { id: 'habit-2', name: '晨跑 / 力量训练 30m', completedDates: buildHabitDates(12, 202) },
  { id: 'habit-3', name: '午间冥想 15 分钟', completedDates: buildHabitDates(8, 303) },
  { id: 'habit-4', name: '睡前无手机阅读 20m', completedDates: buildHabitDates(19, 404) },
  { id: 'habit-5', name: '健康轻食与蔬果', completedDates: buildHabitDates(15, 505) },
  { id: 'habit-6', name: '23:30 前规律入睡', completedDates: buildHabitDates(6, 606) },
];

export const INITIAL_HEALTH: DailyHealthRecord = {
  date: today,
  sleepHours: 7.5,
  bedTime: '23:15',
  wakeTime: '06:45',
  deepSleepHours: 2.2,
  steps: 8420,
  stepGoal: 10000,
  waterMl: 1800,
  waterGoalMl: 2000,
  mood: '平静',
  moodEmoji: '🙂',
};

export const INITIAL_HEALTH_TRENDS: HealthTrendPoint[] = [
  { date: getOffsetDateISO(28).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(28), sleepHours: 7.0, exerciseMin: 32 },
  { date: getOffsetDateISO(23).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(23), sleepHours: 7.4, exerciseMin: 40 },
  { date: getOffsetDateISO(18).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(18), sleepHours: 7.9, exerciseMin: 34 },
  { date: getOffsetDateISO(13).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(13), sleepHours: 6.9, exerciseMin: 46 },
  { date: getOffsetDateISO(8).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(8), sleepHours: 8.2, exerciseMin: 30 },
  { date: getOffsetDateISO(3).slice(5).replace('-', '/'), isoDate: getOffsetDateISO(3), sleepHours: 7.8, exerciseMin: 52 },
  { date: today.slice(5).replace('-', '/'), isoDate: today, sleepHours: 7.5, exerciseMin: 38 },
];

export const INITIAL_JOURNALS: JournalEntry[] = [
  {
    id: 'j-1',
    title: '清晨公园 5 公里与手冲咖啡',
    summary: '今天早晨六点半准时醒来，空气微凉但阳光很好。在公园完成了 5 公里慢跑，心率平稳状态极佳。回家后用耶加雪菲冲了一杯手冲咖啡，迎接高效一天。',
    date: today,
    mood: '平静',
    weather: '晴 14°C',
    imageLabel: '晨跑轨迹 · 2 张图片',
    createdAt: `${today}T09:00:00+08:00`,
  },
  {
    id: 'j-2',
    title: '周末整理书桌与冬日断舍离',
    summary: '花了一个上午彻底清理了书桌和电子文档。扔掉了不再需要的杂物，将线缆重新理顺，桌面恢复了极简干净状态，专注度明显提升。',
    date: getOffsetDateISO(2),
    mood: '良好',
    weather: '多云 11°C',
    imageLabel: '书桌角落 · 1 张图片',
    createdAt: `${getOffsetDateISO(2)}T16:20:00+08:00`,
  },
  {
    id: 'j-3',
    title: '雨夜慢节奏复盘与阅读',
    summary: '窗外下着细雨，屋里暖灯柔和。泡了一壶热茶，逐项梳理了本周的目标达成情况。虽然有几个项目进度稍慢，但整体节奏保持稳定。',
    date: getOffsetDateISO(4),
    mood: '平静',
    weather: '小雨 9°C',
    imageLabel: '雨夜书房 · 3 张图片',
    createdAt: `${getOffsetDateISO(4)}T21:40:00+08:00`,
  },
];

// ==================== Skill Seed ====================
export const INITIAL_SKILLS: SkillDimension[] = [
  { id: 'sk-1', name: '专业技能', score: 92, prevQuarterScore: 84, monthlyDelta: 2, lastPracticedAt: `${today} 14:20` },
  { id: 'sk-2', name: '沟通表达', score: 82, prevQuarterScore: 76, monthlyDelta: 1, lastPracticedAt: `${yesterday} 16:00` },
  { id: 'sk-3', name: '英语', score: 86, prevQuarterScore: 74, monthlyDelta: 4, lastPracticedAt: `${today} 08:30` },
  { id: 'sk-4', name: '写作', score: 78, prevQuarterScore: 72, monthlyDelta: 1, lastPracticedAt: `${getOffsetDateISO(2)} 21:00` },
  { id: 'sk-5', name: '健康', score: 85, prevQuarterScore: 80, monthlyDelta: 2, lastPracticedAt: `${today} 09:00` },
  { id: 'sk-6', name: '领导力', score: 84, prevQuarterScore: 78, monthlyDelta: 1, lastPracticedAt: `${getOffsetDateISO(3)} 15:30` },
];

export const INITIAL_SKILL_NODES: SkillTreeNode[] = [
  { id: 'sn-1', name: '系统架构与分布式设计', category: '技术', level: 5, progress: 92, dimensionId: 'sk-1', lastPracticedAt: `${today} 14:20` },
  { id: 'sn-2', name: 'TypeScript & React 工程化', category: '技术', level: 4, progress: 86, dimensionId: 'sk-1', lastPracticedAt: `${yesterday} 21:00` },
  { id: 'sn-3', name: '商务英语听读与表达', category: '语言', level: 4, progress: 82, dimensionId: 'sk-3', lastPracticedAt: `${today} 08:30` },
  { id: 'sn-4', name: '跨团队沟通与项目推进', category: '软技能', level: 4, progress: 78, dimensionId: 'sk-2', lastPracticedAt: `${getOffsetDateISO(2)} 16:00` },
  { id: 'sn-5', name: '技术写作与知识沉淀', category: '软技能', level: 3, progress: 68, dimensionId: 'sk-4', lastPracticedAt: `${getOffsetDateISO(3)} 20:00` },
  { id: 'sn-6', name: '团队管理与产品思维', category: '软技能', level: 3, progress: 64, dimensionId: 'sk-6', lastPracticedAt: `${getOffsetDateISO(5)} 15:30` },
  { id: 'sn-7', name: 'AI Agent 工作流编排', category: '技术', level: 2, progress: 45, dimensionId: 'sk-1', lastPracticedAt: `${today} 11:10` },
];

export const INITIAL_CERTIFICATES: SkillCertificate[] = [
  { id: 'cert-1', title: 'AWS 认证架构师', subtitle: 'Solutions Architect Professional 高级云架构设计专业认证', earnedDate: '2025.09 获得', tone: 'work' },
  { id: 'cert-2', title: '雅思 7.5 高分', subtitle: '口语 7.5 与阅读 8.5 双优，具备全英文技术会议演讲能力', earnedDate: '2025.05 获得', tone: 'skill' },
  { id: 'cert-3', title: '连续 100 天精进', subtitle: '高频深度学习与每日微习惯坚持里程碑勋章', earnedDate: '2025.11 达成', tone: 'life' },
  { id: 'cert-4', title: '极客时间架构结业', subtitle: '分布式存储与高可用系统架构专栏满分优秀学员', earnedDate: '2024.12 认证', tone: 'study' },
  { id: 'cert-5', title: '20 篇深度专栏', subtitle: '技术写作与工程架构沉淀，累计阅读量突破 10 万', earnedDate: '2026.03 达成', tone: 'brand' },
  { id: 'cert-6', title: '半马完赛 (21km)', subtitle: '配速 5\'20" 个人 PB，全程心率区间控制平稳', earnedDate: '2025.10 完赛', tone: 'life' },
];

export const INITIAL_MILESTONES: SkillMilestone[] = [
  { id: 'ms-1', title: '英语能力正式晋升 Lv4', description: '通过商务会议英文演讲与连续 30 天口语练习考核，综合流利度达 82%。', date: getOffsetDateISO(3), tone: 'brand' },
  { id: 'ms-2', title: '主导 LifeOS 架构晋升 Lv5', description: '独立重构核心数据底座与多维可视化模块，正式达成系统架构大师评级。', date: getOffsetDateISO(20), tone: 'skill' },
  { id: 'ms-3', title: 'AWS 认证架构师专业认证', description: '顺利通过 AWS Solutions Architect Professional 严苛认证考试。', date: '2026-09-22', tone: 'muted' },
  { id: 'ms-4', title: '60+ 人技术团队敏捷分享', description: '受邀在公司内部全员技术沙龙进行前端工程化与架构演进主题演讲。', date: '2026-06-14', tone: 'muted' },
];

// ==================== Finance Seed ====================
export const INITIAL_ASSETS: AssetAccount[] = [
  { id: 'acc-1', name: '招商银行储蓄卡', kind: '现金', balance: 35600 },
  { id: 'acc-2', name: '沪深300与纳指基金', kind: '基金', balance: 57200 },
  { id: 'acc-3', name: '核心权益持仓', kind: '股票', balance: 39400 },
  { id: 'acc-4', name: '稳健定期存款', kind: '定期', balance: 20800 },
  { id: 'acc-5', name: '备用金与其他理财', kind: '其他', balance: 9000 },
];

export const INITIAL_LIABILITIES = 20160;

export const INITIAL_TRANSACTIONS: FinanceTransaction[] = [
  {
    id: 'tx-1',
    type: 'income',
    category: '薪资',
    amount: 15000,
    account: '招商银行',
    note: '本月薪资发放',
    date: getOffsetDateISO(5),
    createdAt: `${getOffsetDateISO(5)}T10:00:00+08:00`,
  },
  {
    id: 'tx-2',
    type: 'income',
    category: '理财收益',
    amount: 800,
    account: '天天基金',
    note: '沪深300指数基金红利',
    date: getOffsetDateISO(2),
    createdAt: `${getOffsetDateISO(2)}T15:00:00+08:00`,
  },
  {
    id: 'tx-3',
    type: 'expense',
    category: '餐饮',
    amount: 3000,
    account: '微信零钱',
    note: '本月工作日午餐与咖啡外食汇总',
    date: getOffsetDateISO(1),
    createdAt: `${yesterday}T13:10:00+08:00`,
  },
  {
    id: 'tx-4',
    type: 'expense',
    category: '交通',
    amount: 1126,
    account: '交通卡',
    note: '地铁通勤与城际出行',
    date: getOffsetDateISO(2),
    createdAt: `${getOffsetDateISO(2)}T08:45:00+08:00`,
  },
  {
    id: 'tx-5',
    type: 'expense',
    category: '学习',
    amount: 1688,
    account: '支付宝',
    note: '技术原版书籍与在线课程订阅',
    date: getOffsetDateISO(3),
    createdAt: `${getOffsetDateISO(3)}T20:15:00+08:00`,
  },
  {
    id: 'tx-6',
    type: 'expense',
    category: '娱乐',
    amount: 938,
    account: '招商银行',
    note: '电影演出与周末运动场馆',
    date: getOffsetDateISO(4),
    createdAt: `${getOffsetDateISO(4)}T19:30:00+08:00`,
  },
  {
    id: 'tx-7',
    type: 'expense',
    category: '其他',
    amount: 2628,
    account: '工商银行',
    note: '居住物业水电与日用采买',
    date: getOffsetDateISO(6),
    createdAt: `${getOffsetDateISO(6)}T11:00:00+08:00`,
  },
  // Previous month sample transactions
  {
    id: 'tx-prev-1',
    type: 'income',
    category: '薪资',
    amount: 15000,
    account: '招商银行',
    note: '上月薪资发放',
    date: getPrevMonthDateISO(15),
    createdAt: `${getPrevMonthDateISO(15)}T10:00:00+08:00`,
  },
  {
    id: 'tx-prev-2',
    type: 'expense',
    category: '餐饮',
    amount: 2480,
    account: '微信零钱',
    note: '上月日常餐饮消费',
    date: getPrevMonthDateISO(20),
    createdAt: `${getPrevMonthDateISO(20)}T19:00:00+08:00`,
  },
  {
    id: 'tx-prev-3',
    type: 'expense',
    category: '其他',
    amount: 3800,
    account: '工商银行',
    note: '上月房租及水电物业',
    date: getPrevMonthDateISO(5),
    createdAt: `${getPrevMonthDateISO(5)}T11:20:00+08:00`,
  },
  {
    id: 'tx-prev-4',
    type: 'expense',
    category: '学习',
    amount: 699,
    account: '支付宝',
    note: '年度架构师专栏续费',
    date: getPrevMonthDateISO(12),
    createdAt: `${getPrevMonthDateISO(12)}T21:10:00+08:00`,
  },
];

export const INITIAL_MONTHLY_BUDGET = 16172;
export const INITIAL_DINING_BUDGET = 2680;
export const INITIAL_CATEGORY_BUDGETS: CategoryBudgets = {
  餐饮: 2680,
  交通: 1400,
  学习: 1500,
  娱乐: 1500,
  其他: 9092,
};
