import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  INITIAL_OKRS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_WEEKLY_REVIEW,
  INITIAL_WORK_HOURS,
} from '../data/mockData';
import type {
  ModuleKey,
  OkrKeyResult,
  OkrObjective,
  TaskPriority,
  TaskStatus,
  VersionedState,
  WorkHourDay,
  WorkProject,
  WorkTask,
} from '../types/lifeos';
import { getShanghaiHHMM } from '../utils/dateTime';
import { migrateTasksV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface TaskStoreData extends VersionedState {
  tasks: WorkTask[];
  projects: WorkProject[];
  okrs: OkrObjective[];
  workHours: WorkHourDay[];
  weeklyReview: string;
  weeklyReviewSavedAt: string;
}

export interface TaskStoreState extends TaskStoreData {
  addTask: (input: {
    title: string;
    priority: TaskPriority;
    dueTime: string;
    dueDate: string;
    projectId?: string;
    status?: TaskStatus;
    subtasksTotal?: number;
    subtasksDone?: number;
    description?: string;
  }) => void;
  updateTask: (
    taskId: string,
    patch: Partial<Omit<WorkTask, 'id' | 'createdAt'>>,
  ) => void;
  moveTaskStatus: (taskId: string, nextStatus: TaskStatus) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  addProject: (name: string, milestoneDaysLeft?: number) => void;
  updateProject: (projectId: string, patch: Partial<Omit<WorkProject, 'id'>>) => void;
  deleteProject: (projectId: string) => void;
  updateWorkHour: (dayIndex: number, hours: number) => void;
  saveWeeklyReview: (content: string) => void;
  updateKrProgress: (okrId: string, krId: string, nextCurrent: number) => void;
  addOkr: (input: { code?: string; period: string; title: string }) => void;
  updateOkr: (
    okrId: string,
    patch: { code?: string; title?: string; period?: string },
  ) => void;
  deleteOkr: (okrId: string) => void;
  addKeyResult: (
    okrId: string,
    input: {
      title: string;
      current: number;
      target: number;
      unit: string;
      moduleColor: ModuleKey;
    },
  ) => void;
  updateKeyResult: (
    okrId: string,
    krId: string,
    patch: Partial<Omit<OkrKeyResult, 'id'>>,
  ) => void;
  deleteKeyResult: (okrId: string, krId: string) => void;
  hydrateTaskStore: (data: Partial<TaskStoreData>) => void;
  resetTasks: () => void;
}

const defaultTaskData: TaskStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  tasks: INITIAL_TASKS,
  projects: INITIAL_PROJECTS,
  okrs: INITIAL_OKRS,
  workHours: INITIAL_WORK_HOURS,
  weeklyReview: INITIAL_WEEKLY_REVIEW,
  weeklyReviewSavedAt: getShanghaiHHMM(),
};

function recomputeProjectProgress(projects: WorkProject[], tasks: WorkTask[]): WorkProject[] {
  return projects.map((proj) => {
    const projectTasks = tasks.filter((t) => t.projectId === proj.id);
    if (projectTasks.length === 0) return proj;
    const doneCount = projectTasks.filter((t) => t.completed || t.status === 'done').length;
    const progress = Math.round((doneCount / projectTasks.length) * 100);
    return {
      ...proj,
      progress,
      status: progress === 100 ? 'completed' : 'active',
    };
  });
}

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set) => ({
      ...defaultTaskData,

      addTask: ({
        title,
        priority,
        dueTime,
        dueDate,
        projectId,
        status = 'todo',
        subtasksTotal = 0,
        subtasksDone = 0,
        description,
      }) =>
        set((state) => {
          const now = new Date().toISOString();
          const isDone = status === 'done';
          const nextTask: WorkTask = {
            id: `task-${Date.now()}`,
            title: title.trim(),
            priority,
            status,
            dueTime: dueTime || '18:00',
            dueDate,
            projectId: projectId || state.projects[0]?.id || 'proj-lifeos',
            completed: isDone,
            completedAt: isDone ? now : undefined,
            subtasksTotal: Math.max(0, subtasksTotal),
            subtasksDone: Math.min(Math.max(0, subtasksDone), Math.max(0, subtasksTotal)),
            description: description?.trim() || undefined,
            createdAt: now,
          };
          const tasks = [nextTask, ...state.tasks];
          return {
            tasks,
            projects: recomputeProjectProgress(state.projects, tasks),
          };
        }),

      updateTask: (taskId, patch) =>
        set((state) => {
          const tasks = state.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const nextStatus = patch.status ?? t.status;
            const nextCompleted =
              typeof patch.completed === 'boolean'
                ? patch.completed
                : nextStatus === 'done';
            const resolvedStatus: TaskStatus = nextCompleted
              ? 'done'
              : nextStatus === 'done'
                ? 'todo'
                : nextStatus;
            return {
              ...t,
              ...patch,
              status: resolvedStatus,
              completed: nextCompleted,
              completedAt: nextCompleted
                ? t.completedAt || new Date().toISOString()
                : undefined,
            };
          });
          return {
            tasks,
            projects: recomputeProjectProgress(state.projects, tasks),
          };
        }),

      moveTaskStatus: (taskId, nextStatus) =>
        set((state) => {
          const tasks = state.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const isDone = nextStatus === 'done';
            return {
              ...t,
              status: nextStatus,
              completed: isDone,
              completedAt: isDone ? new Date().toISOString() : undefined,
            };
          });
          return {
            tasks,
            projects: recomputeProjectProgress(state.projects, tasks),
          };
        }),

      toggleTask: (taskId) =>
        set((state) => {
          const tasks = state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  completed: !t.completed,
                  status: (!t.completed ? 'done' : 'todo') as TaskStatus,
                  completedAt: !t.completed ? new Date().toISOString() : undefined,
                }
              : t,
          );
          return {
            tasks,
            projects: recomputeProjectProgress(state.projects, tasks),
          };
        }),

      deleteTask: (taskId) =>
        set((state) => {
          const tasks = state.tasks.filter((t) => t.id !== taskId);
          return {
            tasks,
            projects: recomputeProjectProgress(state.projects, tasks),
          };
        }),

      addProject: (name, milestoneDaysLeft = 14) =>
        set((state) => ({
          projects: [
            ...state.projects,
            {
              id: `proj-${Date.now()}`,
              name: name.trim(),
              progress: 0,
              status: 'active',
              milestoneDaysLeft: Math.max(1, milestoneDaysLeft),
            },
          ],
        })),

      updateProject: (projectId, patch) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, ...patch } : p,
          ),
        })),

      deleteProject: (projectId) =>
        set((state) => {
          if (state.projects.length <= 1) return state;
          const remaining = state.projects.filter((p) => p.id !== projectId);
          const fallbackId = remaining[0].id;
          const tasks = state.tasks.map((t) =>
            t.projectId === projectId ? { ...t, projectId: fallbackId } : t,
          );
          return {
            projects: recomputeProjectProgress(remaining, tasks),
            tasks,
          };
        }),

      updateWorkHour: (dayIndex, hours) =>
        set((state) => ({
          workHours: state.workHours.map((d, idx) =>
            idx === dayIndex ? { ...d, hours: Math.max(0, Math.min(24, Number(hours))) } : d,
          ),
        })),

      saveWeeklyReview: (content) =>
        set({
          weeklyReview: content,
          weeklyReviewSavedAt: getShanghaiHHMM(),
        }),

      updateKrProgress: (okrId, krId, nextCurrent) =>
        set((state) => ({
          okrs: state.okrs.map((okr) =>
            okr.id !== okrId
              ? okr
              : {
                  ...okr,
                  keyResults: okr.keyResults.map((kr) =>
                    kr.id === krId
                      ? { ...kr, current: Math.max(0, Math.min(kr.target, nextCurrent)) }
                      : kr,
                  ),
                },
          ),
        })),

      addOkr: ({ code, period, title }) =>
        set((state) => ({
          okrs: [
            ...state.okrs,
            {
              id: `okr-${Date.now()}`,
              code: code?.trim() || `O${state.okrs.length + 1}`,
              period: period.trim() || '2026 年度目标',
              title: title.trim(),
              keyResults: [],
            },
          ],
        })),

      updateOkr: (okrId, patch) =>
        set((state) => ({
          okrs: state.okrs.map((okr) =>
            okr.id === okrId ? { ...okr, ...patch } : okr,
          ),
        })),

      deleteOkr: (okrId) =>
        set((state) => ({
          okrs: state.okrs.filter((okr) => okr.id !== okrId),
        })),

      addKeyResult: (okrId, { title, current, target, unit, moduleColor }) =>
        set((state) => ({
          okrs: state.okrs.map((okr) => {
            if (okr.id !== okrId) return okr;
            const safeTarget = Math.max(1, Number(target) || 100);
            const safeCurrent = Math.max(0, Math.min(safeTarget, Number(current) || 0));
            const nextKr: OkrKeyResult = {
              id: `kr-${Date.now()}`,
              code: `KR${okr.keyResults.length + 1}`,
              title: title.trim(),
              current: safeCurrent,
              target: safeTarget,
              unit: unit.trim() || '%',
              moduleColor,
            };
            return { ...okr, keyResults: [...okr.keyResults, nextKr] };
          }),
        })),

      updateKeyResult: (okrId, krId, patch) =>
        set((state) => ({
          okrs: state.okrs.map((okr) => {
            if (okr.id !== okrId) return okr;
            return {
              ...okr,
              keyResults: okr.keyResults.map((kr) => {
                if (kr.id !== krId) return kr;
                const target =
                  typeof patch.target === 'number' ? Math.max(1, patch.target) : kr.target;
                const current =
                  typeof patch.current === 'number'
                    ? Math.max(0, Math.min(target, patch.current))
                    : Math.min(target, kr.current);
                return { ...kr, ...patch, target, current };
              }),
            };
          }),
        })),

      deleteKeyResult: (okrId, krId) =>
        set((state) => ({
          okrs: state.okrs.map((okr) =>
            okr.id !== okrId
              ? okr
              : {
                  ...okr,
                  keyResults: okr.keyResults.filter((kr) => kr.id !== krId),
                },
          ),
        })),

      hydrateTaskStore: (data) =>
        set({
          ...defaultTaskData,
          ...data,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        }),

      resetTasks: () => set({ ...defaultTaskData }),
    }),
    {
      name: 'lifeos-tasks-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<TaskStoreData>('tasks', defaultTaskData, {
        1: migrateTasksV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        tasks: state.tasks,
        projects: state.projects,
        okrs: state.okrs,
        workHours: state.workHours,
        weeklyReview: state.weeklyReview,
        weeklyReviewSavedAt: state.weeklyReviewSavedAt,
      }),
    },
  ),
);
