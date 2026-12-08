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
  OkrObjective,
  TaskPriority,
  TaskStatus,
  VersionedState,
  WorkHourDay,
  WorkProject,
  WorkTask,
} from '../types/lifeos';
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
  updateOkr: (
    okrId: string,
    patch: { title?: string; period?: string },
  ) => void;
  hydrateTaskStore: (data: Partial<TaskStoreData>) => void;
  resetTasks: () => void;
}

function getNowHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const defaultTaskData: TaskStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  tasks: INITIAL_TASKS,
  projects: INITIAL_PROJECTS,
  okrs: INITIAL_OKRS,
  workHours: INITIAL_WORK_HOURS,
  weeklyReview: INITIAL_WEEKLY_REVIEW,
  weeklyReviewSavedAt: getNowHHMM(),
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
          weeklyReviewSavedAt: getNowHHMM(),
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

      updateOkr: (okrId, patch) =>
        set((state) => ({
          okrs: state.okrs.map((okr) =>
            okr.id === okrId ? { ...okr, ...patch } : okr,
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
