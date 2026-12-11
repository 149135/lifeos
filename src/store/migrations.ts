import {
  INITIAL_ASSETS,
  INITIAL_CATEGORY_BUDGETS,
  INITIAL_CERTIFICATES,
  INITIAL_DINING_BUDGET,
  INITIAL_HABITS,
  INITIAL_HEALTH,
  INITIAL_HEALTH_TRENDS,
  INITIAL_JOURNALS,
  INITIAL_LIABILITIES,
  INITIAL_MILESTONES,
  INITIAL_MONTHLY_BUDGET,
  INITIAL_OKRS,
  INITIAL_PROJECTS,
  INITIAL_SKILL_NODES,
  INITIAL_SKILLS,
  INITIAL_STUDY_ITEMS,
  INITIAL_STUDY_LOGS,
  INITIAL_STUDY_NOTES,
  INITIAL_STUDY_PLANS,
  INITIAL_TASKS,
  INITIAL_TRANSACTIONS,
  INITIAL_WEEKLY_REVIEW,
  INITIAL_WORK_HOURS,
} from '../data/mockData';
import {
  DEFAULT_DASHBOARD_ORDER,
  type CategoryBudgets,
  type DashboardCardKey,
  type TaskStatus,
  type WorkTask,
} from '../types/lifeos';
import { getShanghaiHHMM } from '../utils/dateTime';
import { CURRENT_SCHEMA_VERSION } from './schema';

const VALID_CARD_KEYS = new Set<DashboardCardKey>(DEFAULT_DASHBOARD_ORDER);

function normalizeDashboardOrder(raw: unknown): DashboardCardKey[] {
  if (!Array.isArray(raw)) return [...DEFAULT_DASHBOARD_ORDER];
  const filtered = raw.filter(
    (k): k is DashboardCardKey =>
      typeof k === 'string' && VALID_CARD_KEYS.has(k as DashboardCardKey),
  );
  const missing = DEFAULT_DASHBOARD_ORDER.filter((k) => !filtered.includes(k));
  return [...filtered, ...missing];
}

function getNowHHMM(): string {
  return getShanghaiHHMM();
}

/**
 * v1 -> v2 Migration: Work / Tasks Store
 * - Preserves all v1 tasks & projects without loss
 * - Normalizes missing task.status / subtasks metadata
 * - Initializes v2 OKRs, workHours, and weeklyReview fields
 */
export function migrateTasksV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  const rawTasks = Array.isArray(state.tasks) ? state.tasks : INITIAL_TASKS;
  const normalizedTasks = rawTasks.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const t = item as Partial<WorkTask>;
    const completed = Boolean(t.completed || t.status === 'done');
    const status: TaskStatus =
      t.status === 'todo' ||
      t.status === 'in_progress' ||
      t.status === 'review' ||
      t.status === 'done'
        ? t.status
        : completed
          ? 'done'
          : 'todo';
    return {
      ...t,
      status,
      completed,
      subtasksDone: typeof t.subtasksDone === 'number' ? t.subtasksDone : 0,
      subtasksTotal: typeof t.subtasksTotal === 'number' ? t.subtasksTotal : 0,
    };
  });

  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    tasks: normalizedTasks,
    projects: Array.isArray(state.projects) ? state.projects : INITIAL_PROJECTS,
    okrs: Array.isArray(state.okrs) && state.okrs.length > 0 ? state.okrs : INITIAL_OKRS,
    workHours: Array.isArray(state.workHours) ? state.workHours : INITIAL_WORK_HOURS,
    weeklyReview:
      typeof state.weeklyReview === 'string' ? state.weeklyReview : INITIAL_WEEKLY_REVIEW,
    weeklyReviewSavedAt:
      typeof state.weeklyReviewSavedAt === 'string'
        ? state.weeklyReviewSavedAt
        : getNowHHMM(),
  };
}

/**
 * v1 -> v2 Migration: Study Store
 * - Preserves all v1 study logs & study items
 * - Backfills v2 study plans and knowledge notes
 */
export function migrateStudyV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    logs: Array.isArray(state.logs) ? state.logs : INITIAL_STUDY_LOGS,
    items: Array.isArray(state.items) ? state.items : INITIAL_STUDY_ITEMS,
    plans: Array.isArray(state.plans) ? state.plans : INITIAL_STUDY_PLANS,
    notes: Array.isArray(state.notes) ? state.notes : INITIAL_STUDY_NOTES,
  };
}

/**
 * v1 -> v2 Migration: Life / Habits Store
 * - Preserves all v1 habits, health vitals & journals
 * - Backfills v2 extended sleep/goal vitals & 30-day healthTrends
 */
export function migrateHabitsV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  const prevHealth =
    state.todayHealth && typeof state.todayHealth === 'object'
      ? (state.todayHealth as Record<string, unknown>)
      : {};
  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    habits: Array.isArray(state.habits) ? state.habits : INITIAL_HABITS,
    todayHealth: {
      ...INITIAL_HEALTH,
      ...prevHealth,
    },
    healthTrends: Array.isArray(state.healthTrends)
      ? state.healthTrends
      : INITIAL_HEALTH_TRENDS,
    journals: Array.isArray(state.journals) ? state.journals : INITIAL_JOURNALS,
  };
}

/**
 * v1 -> v2 Migration: Skill Store
 * - Preserves all v1 six-dimension skill ratings
 * - Backfills v2 skill tree nodes, certificates, and growth milestones
 */
export function migrateSkillsV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    dimensions: Array.isArray(state.dimensions) ? state.dimensions : INITIAL_SKILLS,
    nodes: Array.isArray(state.nodes) ? state.nodes : INITIAL_SKILL_NODES,
    certificates: Array.isArray(state.certificates)
      ? state.certificates
      : INITIAL_CERTIFICATES,
    milestones: Array.isArray(state.milestones) ? state.milestones : INITIAL_MILESTONES,
  };
}

/**
 * v1 -> v2 Migration: Finance Store
 * - Preserves all v1 transactions, assets & monthlyBudget
 * - Backfills v2 liabilities, diningBudget & per-category budgets cleanly
 */
export function migrateFinanceV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  const diningBudget =
    typeof state.diningBudget === 'number' ? state.diningBudget : INITIAL_DINING_BUDGET;
  const prevCatBudgets =
    state.categoryBudgets && typeof state.categoryBudgets === 'object'
      ? (state.categoryBudgets as Partial<CategoryBudgets>)
      : {};

  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    transactions: Array.isArray(state.transactions)
      ? state.transactions
      : INITIAL_TRANSACTIONS,
    assets: Array.isArray(state.assets) ? state.assets : INITIAL_ASSETS,
    liabilities:
      typeof state.liabilities === 'number' ? state.liabilities : INITIAL_LIABILITIES,
    monthlyBudget:
      typeof state.monthlyBudget === 'number'
        ? state.monthlyBudget
        : INITIAL_MONTHLY_BUDGET,
    diningBudget,
    categoryBudgets: {
      ...INITIAL_CATEGORY_BUDGETS,
      餐饮: diningBudget,
      ...prevCatBudgets,
    },
  };
}

/**
 * v1 -> v2 Migration: UI & Layout Preferences Store
 * - Preserves v1 theme & hiddenModules
 * - Initializes v2 draggable moduleOrder, roadmapSuggestions
 * - Sets lastSeenVersion = null so upgraded v1 users see the V2.0 onboarding card once
 */
export function migrateUIV1ToV2(
  state: Record<string, unknown>,
): Record<string, unknown> {
  const hiddenRaw = Array.isArray(state.hiddenModules) ? state.hiddenModules : [];
  const hiddenModules = hiddenRaw.filter(
    (k): k is DashboardCardKey =>
      typeof k === 'string' && VALID_CARD_KEYS.has(k as DashboardCardKey),
  );

  return {
    ...state,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    theme: state.theme === 'dark' ? 'dark' : 'light',
    hiddenModules,
    hiddenPositions:
      state.hiddenPositions && typeof state.hiddenPositions === 'object'
        ? state.hiddenPositions
        : {},
    moduleOrder: normalizeDashboardOrder(state.moduleOrder),
    lastSeenVersion: null, // Trigger LifeOS 2.0 release onboarding card once after upgrade
    roadmapSuggestions: Array.isArray(state.roadmapSuggestions)
      ? state.roadmapSuggestions
      : [],
    lastSyncedAt:
      typeof state.lastSyncedAt === 'string' ? state.lastSyncedAt : getNowHHMM(),
  };
}
