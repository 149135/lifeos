import { formatDateISO } from '../data/mockData';
import {
  migrateFinanceV1ToV2,
  migrateHabitsV1ToV2,
  migrateSkillsV1ToV2,
  migrateStudyV1ToV2,
  migrateTasksV1ToV2,
  migrateUIV1ToV2,
} from '../store/migrations';
import {
  CURRENT_SCHEMA_VERSION,
  useFinanceStore,
  useHabitStore,
  useSkillStore,
  useStudyStore,
  useTaskStore,
  useUIStore,
} from '../store';
import type { FinanceStoreData } from '../store/useFinanceStore';
import type { HabitStoreData } from '../store/useHabitStore';
import type { SkillStoreData } from '../store/useSkillStore';
import type { StudyStoreData } from '../store/useStudyStore';
import type { TaskStoreData } from '../store/useTaskStore';
import type { UIStoreData } from '../store/useUIStore';

export interface LifeOSBackupPayload {
  app: 'LifeOS';
  schemaVersion: number;
  exportedAt: string;
  stores: {
    tasks?: Partial<TaskStoreData>;
    study?: Partial<StudyStoreData>;
    habits?: Partial<HabitStoreData>;
    skills?: Partial<SkillStoreData>;
    finance?: Partial<FinanceStoreData>;
    ui?: Partial<UIStoreData>;
  };
}

export interface BackupSummary {
  schemaVersion: number;
  exportedAt: string;
  tasksCount: number;
  projectsCount: number;
  studyLogsCount: number;
  studyItemsCount: number;
  habitsCount: number;
  journalsCount: number;
  skillNodesCount: number;
  transactionsCount: number;
  assetsCount: number;
}

export function buildLifeOSBackupPayload(): LifeOSBackupPayload {
  const taskState = useTaskStore.getState();
  const studyState = useStudyStore.getState();
  const habitState = useHabitStore.getState();
  const skillState = useSkillStore.getState();
  const financeState = useFinanceStore.getState();
  const uiState = useUIStore.getState();

  return {
    app: 'LifeOS',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    stores: {
      tasks: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        tasks: taskState.tasks,
        projects: taskState.projects,
        okrs: taskState.okrs,
        workHours: taskState.workHours,
        weeklyReview: taskState.weeklyReview,
        weeklyReviewSavedAt: taskState.weeklyReviewSavedAt,
      },
      study: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        logs: studyState.logs,
        items: studyState.items,
        plans: studyState.plans,
        notes: studyState.notes,
      },
      habits: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        habits: habitState.habits,
        todayHealth: habitState.todayHealth,
        healthTrends: habitState.healthTrends,
        journals: habitState.journals,
      },
      skills: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        dimensions: skillState.dimensions,
        nodes: skillState.nodes,
        certificates: skillState.certificates,
        milestones: skillState.milestones,
      },
      finance: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        transactions: financeState.transactions,
        assets: financeState.assets,
        liabilities: financeState.liabilities,
        monthlyBudget: financeState.monthlyBudget,
        diningBudget: financeState.diningBudget,
        categoryBudgets: financeState.categoryBudgets,
      },
      ui: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        theme: uiState.theme,
        lastSeenVersion: uiState.lastSeenVersion,
        hiddenModules: uiState.hiddenModules,
        hiddenPositions: uiState.hiddenPositions,
        moduleOrder: uiState.moduleOrder,
        roadmapSuggestions: uiState.roadmapSuggestions,
        lastSyncedAt: uiState.lastSyncedAt,
      },
    },
  };
}

export function downloadLifeOSBackup(): { filename: string; bytes: number } {
  const payload = buildLifeOSBackupPayload();
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const filename = `lifeos-backup-${formatDateISO(new Date())}.json`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return { filename, bytes: blob.size };
}

export function parseLifeOSBackup(rawText: string): {
  payload: LifeOSBackupPayload;
  summary: BackupSummary;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('JSON 解析失败，请确认选择的是合法的 LifeOS JSON 备份文件。');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('备份文件结构无效：根节点必须是 JSON 对象。');
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'LifeOS' || !obj.stores || typeof obj.stores !== 'object') {
    throw new Error('该文件不是标准 LifeOS 备份格式（缺少 app: "LifeOS" 或 stores 字段）。');
  }

  const stores = obj.stores as LifeOSBackupPayload['stores'];
  const payload: LifeOSBackupPayload = {
    app: 'LifeOS',
    schemaVersion:
      typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1,
    exportedAt:
      typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    stores,
  };

  const summary: BackupSummary = {
    schemaVersion: payload.schemaVersion,
    exportedAt: payload.exportedAt,
    tasksCount: Array.isArray(stores.tasks?.tasks) ? stores.tasks.tasks.length : 0,
    projectsCount: Array.isArray(stores.tasks?.projects) ? stores.tasks.projects.length : 0,
    studyLogsCount: Array.isArray(stores.study?.logs) ? stores.study.logs.length : 0,
    studyItemsCount: Array.isArray(stores.study?.items) ? stores.study.items.length : 0,
    habitsCount: Array.isArray(stores.habits?.habits) ? stores.habits.habits.length : 0,
    journalsCount: Array.isArray(stores.habits?.journals) ? stores.habits.journals.length : 0,
    skillNodesCount: Array.isArray(stores.skills?.nodes)
      ? stores.skills.nodes.length
      : Array.isArray(stores.skills?.dimensions)
        ? stores.skills.dimensions.length
        : 0,
    transactionsCount: Array.isArray(stores.finance?.transactions)
      ? stores.finance.transactions.length
      : 0,
    assetsCount: Array.isArray(stores.finance?.assets) ? stores.finance.assets.length : 0,
  };

  return { payload, summary };
}

export function applyLifeOSBackup(payload: LifeOSBackupPayload): void {
  const { stores, schemaVersion } = payload;
  const needsV1Migration = schemaVersion < CURRENT_SCHEMA_VERSION;

  if (stores.tasks) {
    const data = needsV1Migration
      ? (migrateTasksV1ToV2(stores.tasks as Record<string, unknown>) as Partial<TaskStoreData>)
      : stores.tasks;
    useTaskStore.getState().hydrateTaskStore(data);
  }
  if (stores.study) {
    const data = needsV1Migration
      ? (migrateStudyV1ToV2(stores.study as Record<string, unknown>) as Partial<StudyStoreData>)
      : stores.study;
    useStudyStore.getState().hydrateStudyStore(data);
  }
  if (stores.habits) {
    const data = needsV1Migration
      ? (migrateHabitsV1ToV2(stores.habits as Record<string, unknown>) as Partial<HabitStoreData>)
      : stores.habits;
    useHabitStore.getState().hydrateHabitStore(data);
  }
  if (stores.skills) {
    const data = needsV1Migration
      ? (migrateSkillsV1ToV2(stores.skills as Record<string, unknown>) as Partial<SkillStoreData>)
      : stores.skills;
    useSkillStore.getState().hydrateSkillStore(data);
  }
  if (stores.finance) {
    const data = needsV1Migration
      ? (migrateFinanceV1ToV2(stores.finance as Record<string, unknown>) as Partial<FinanceStoreData>)
      : stores.finance;
    useFinanceStore.getState().hydrateFinanceStore(data);
  }
  if (stores.ui) {
    const data = needsV1Migration
      ? (migrateUIV1ToV2(stores.ui as Record<string, unknown>) as Partial<UIStoreData>)
      : stores.ui;
    useUIStore.getState().hydrateUIStore(data);
  }
  useUIStore.getState().touchSyncedAt();
}

export function resetAllLifeOSData(): void {
  useTaskStore.getState().resetTasks();
  useStudyStore.getState().resetStudy();
  useHabitStore.getState().resetHabits();
  useSkillStore.getState().resetSkills();
  useFinanceStore.getState().resetFinance();
  useUIStore.getState().resetUI();
}
