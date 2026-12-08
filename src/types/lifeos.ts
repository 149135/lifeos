export type ModuleKey = 'life' | 'work' | 'study' | 'skill' | 'finance';

export type DashboardCardKey =
  | 'work'
  | 'study'
  | 'life'
  | 'skill'
  | 'finance'
  | 'timeline'
  | 'okr';

export const DEFAULT_DASHBOARD_ORDER: DashboardCardKey[] = [
  'work',
  'study',
  'life',
  'skill',
  'finance',
  'timeline',
  'okr',
];

export type TaskPriority = 'P0' | 'P1' | 'P2';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface VersionedState {
  schemaVersion: number;
}

// ==================== Work ====================
export interface WorkTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueTime: string;
  dueDate: string; // YYYY-MM-DD
  projectId: string;
  completed: boolean;
  createdAt: string; // ISO string
  completedAt?: string;
  subtasksDone?: number;
  subtasksTotal?: number;
  description?: string;
}

export interface WorkProject {
  id: string;
  name: string;
  progress: number; // 0-100
  status: 'active' | 'completed';
  milestoneDaysLeft?: number;
}

export type WorkHourCategory = '研发编码' | '评审沟通' | '文档规划';

export interface WorkHourDay {
  day: string; // 一..日
  hours: number;
  category: WorkHourCategory;
}

export interface OkrKeyResult {
  id: string;
  code: string; // KR1, KR2, KR3
  title: string;
  current: number;
  target: number;
  unit: string;
  moduleColor: ModuleKey;
}

export interface OkrObjective {
  id: string;
  code: string; // O1
  period: string; // 2026 年度目标
  title: string;
  keyResults: OkrKeyResult[];
}

// ==================== Study ====================
export interface StudyLog {
  id: string;
  topic: string;
  courseId?: string;
  hours: number;
  date: string; // YYYY-MM-DD
  note?: string;
  tags?: string[];
  createdAt: string;
}

export interface StudyItem {
  id: string;
  title: string;
  description?: string;
  type: 'book' | 'course';
  progress: number; // 0-100
  totalUnits: number;
  completedUnits: number;
  lastStudiedAt: string;
}

export interface StudyPlanItem {
  id: string;
  title: string;
  plannedMinutes: number;
  completed: boolean;
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  date: string; // YYYY-MM-DD
  updatedAt: string;
}

// ==================== Life ====================
export interface HabitItem {
  id: string;
  name: string;
  completedDates: string[]; // YYYY-MM-DD[]
}

export interface DailyHealthRecord {
  date: string; // YYYY-MM-DD
  sleepHours: number;
  bedTime?: string;
  wakeTime?: string;
  deepSleepHours?: number;
  steps: number;
  stepGoal?: number;
  waterMl: number;
  waterGoalMl?: number;
  mood: '开心' | '良好' | '平静' | '一般' | '疲惫';
  moodEmoji: string;
}

export interface HealthTrendPoint {
  date: string; // MM/DD
  isoDate: string; // YYYY-MM-DD
  sleepHours: number;
  exerciseMin: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  summary: string;
  date: string; // YYYY-MM-DD
  mood: DailyHealthRecord['mood'] | string;
  weather: string;
  imageLabel?: string;
  createdAt: string;
}

// ==================== Skill ====================
export interface SkillDimension {
  id: string;
  name: string;
  score: number; // 0-100
  prevQuarterScore: number; // 0-100
  monthlyDelta: number;
  lastPracticedAt: string;
}

export type SkillCategory = '技术' | '语言' | '软技能';

export interface SkillTreeNode {
  id: string;
  name: string;
  category: SkillCategory;
  level: number; // 1-5
  progress: number; // 0-100
  dimensionId: string;
  lastPracticedAt: string;
}

export interface SkillCertificate {
  id: string;
  title: string;
  subtitle: string;
  earnedDate: string;
  tone: 'brand' | 'skill' | 'life' | 'study' | 'work';
}

export interface SkillMilestone {
  id: string;
  title: string;
  description: string;
  date: string;
  tone: 'brand' | 'skill' | 'muted';
}

// ==================== Finance ====================
export type TransactionType = 'income' | 'expense';
export type ExpenseCategory = '餐饮' | '交通' | '学习' | '娱乐' | '其他';
export type IncomeCategory = '薪资' | '理财收益' | '兼职' | '其他收入';

export interface FinanceTransaction {
  id: string;
  type: TransactionType;
  category: ExpenseCategory | IncomeCategory;
  amount: number;
  account: string;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AssetAccount {
  id: string;
  name: string;
  kind: '现金' | '基金' | '股票' | '定期' | '其他';
  balance: number;
}

export type CategoryBudgets = Record<ExpenseCategory, number>;

// ==================== Common ====================
export interface TimelineActivity {
  id: string;
  module: ModuleKey;
  title: string;
  description: string;
  timeLabel: string;
  sortTimestamp: number;
}

export type QuickRecordTab = 'task' | 'finance' | 'study' | 'journal';
export type ThemeMode = 'light' | 'dark';
