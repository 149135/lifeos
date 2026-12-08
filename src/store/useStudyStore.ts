import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  formatDateISO,
  INITIAL_STUDY_ITEMS,
  INITIAL_STUDY_LOGS,
  INITIAL_STUDY_NOTES,
  INITIAL_STUDY_PLANS,
} from '../data/mockData';
import type {
  StudyItem,
  StudyLog,
  StudyNote,
  StudyPlanItem,
  VersionedState,
} from '../types/lifeos';
import { migrateStudyV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface StudyStoreData extends VersionedState {
  logs: StudyLog[];
  items: StudyItem[];
  plans: StudyPlanItem[];
  notes: StudyNote[];
}

export interface StudyStoreState extends StudyStoreData {
  addStudyLog: (input: {
    topic: string;
    hours: number;
    date: string;
    courseId?: string;
    note?: string;
    tags?: string[];
  }) => void;
  updateStudyLog: (logId: string, patch: Partial<Omit<StudyLog, 'id' | 'createdAt'>>) => void;
  deleteStudyLog: (logId: string) => void;
  addStudyItem: (input: {
    title: string;
    description?: string;
    type: 'book' | 'course';
    progress: number;
    totalUnits?: number;
  }) => void;
  updateStudyItem: (itemId: string, patch: Partial<Omit<StudyItem, 'id'>>) => void;
  updateStudyItemProgress: (itemId: string, progress: number) => void;
  deleteStudyItem: (itemId: string) => void;
  addStudyPlan: (title: string, plannedMinutes: number) => void;
  toggleStudyPlan: (planId: string) => void;
  deleteStudyPlan: (planId: string) => void;
  addStudyNote: (input: { title: string; content: string; tags: string[]; date?: string }) => void;
  updateStudyNote: (noteId: string, patch: Partial<Omit<StudyNote, 'id'>>) => void;
  deleteStudyNote: (noteId: string) => void;
  hydrateStudyStore: (data: Partial<StudyStoreData>) => void;
  resetStudy: () => void;
}

const defaultStudyData: StudyStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  logs: INITIAL_STUDY_LOGS,
  items: INITIAL_STUDY_ITEMS,
  plans: INITIAL_STUDY_PLANS,
  notes: INITIAL_STUDY_NOTES,
};

export const useStudyStore = create<StudyStoreState>()(
  persist(
    (set) => ({
      ...defaultStudyData,

      addStudyLog: ({ topic, hours, date, courseId, note, tags }) =>
        set((state) => {
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const newLog: StudyLog = {
            id: `sl-${Date.now()}`,
            topic: topic.trim(),
            hours: Math.max(0.1, Number(hours)),
            date,
            courseId,
            note: note?.trim(),
            tags: tags?.filter(Boolean),
            createdAt: now.toISOString(),
          };

          const updatedItems = courseId
            ? state.items.map((item) =>
                item.id === courseId
                  ? {
                      ...item,
                      progress: Math.min(100, Math.round(item.progress + hours * 3)),
                      lastStudiedAt: `${date} ${timeStr}`,
                    }
                  : item,
              )
            : state.items;

          return {
            logs: [newLog, ...state.logs],
            items: updatedItems,
          };
        }),

      updateStudyLog: (logId, patch) =>
        set((state) => ({
          logs: state.logs.map((l) => (l.id === logId ? { ...l, ...patch } : l)),
        })),

      deleteStudyLog: (logId) =>
        set((state) => ({
          logs: state.logs.filter((l) => l.id !== logId),
        })),

      addStudyItem: ({ title, description, type, progress, totalUnits = 12 }) =>
        set((state) => {
          const safeProgress = Math.max(0, Math.min(100, Math.round(progress)));
          const newItem: StudyItem = {
            id: `study-item-${Date.now()}`,
            title: title.trim(),
            description: description?.trim() || (type === 'book' ? '专业书籍精读' : '系统化专题课程'),
            type,
            progress: safeProgress,
            totalUnits: Math.max(1, totalUnits),
            completedUnits: Math.round((safeProgress / 100) * Math.max(1, totalUnits)),
            lastStudiedAt: `${formatDateISO(new Date())} 刚刚`,
          };
          return { items: [newItem, ...state.items] };
        }),

      updateStudyItem: (itemId, patch) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== itemId) return item;
            const nextProgress =
              typeof patch.progress === 'number'
                ? Math.max(0, Math.min(100, Math.round(patch.progress)))
                : item.progress;
            return {
              ...item,
              ...patch,
              progress: nextProgress,
              completedUnits: Math.round((nextProgress / 100) * (patch.totalUnits || item.totalUnits)),
            };
          }),
        })),

      updateStudyItemProgress: (itemId, progress) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== itemId) return item;
            const nextProgress = Math.max(0, Math.min(100, Math.round(progress)));
            return {
              ...item,
              progress: nextProgress,
              completedUnits: Math.round((nextProgress / 100) * item.totalUnits),
              lastStudiedAt: `${formatDateISO(new Date())} 刚刚`,
            };
          }),
        })),

      deleteStudyItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        })),

      addStudyPlan: (title, plannedMinutes) =>
        set((state) => ({
          plans: [
            ...state.plans,
            {
              id: `sp-${Date.now()}`,
              title: title.trim(),
              plannedMinutes: Math.max(5, Number(plannedMinutes) || 30),
              completed: false,
            },
          ],
        })),

      toggleStudyPlan: (planId) =>
        set((state) => ({
          plans: state.plans.map((p) =>
            p.id === planId ? { ...p, completed: !p.completed } : p,
          ),
        })),

      deleteStudyPlan: (planId) =>
        set((state) => ({
          plans: state.plans.filter((p) => p.id !== planId),
        })),

      addStudyNote: ({ title, content, tags, date }) =>
        set((state) => {
          const nowISO = new Date().toISOString();
          const note: StudyNote = {
            id: `sn-${Date.now()}`,
            title: title.trim(),
            content: content.trim(),
            tags: tags.map((t) => t.trim()).filter(Boolean),
            date: date || formatDateISO(new Date()),
            updatedAt: nowISO,
          };
          return { notes: [note, ...state.notes] };
        }),

      updateStudyNote: (noteId, patch) =>
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === noteId
              ? { ...n, ...patch, updatedAt: new Date().toISOString() }
              : n,
          ),
        })),

      deleteStudyNote: (noteId) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== noteId),
        })),

      hydrateStudyStore: (data) =>
        set({
          ...defaultStudyData,
          ...data,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        }),

      resetStudy: () => set({ ...defaultStudyData }),
    }),
    {
      name: 'lifeos-study-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<StudyStoreData>('study', defaultStudyData, {
        1: migrateStudyV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        logs: state.logs,
        items: state.items,
        plans: state.plans,
        notes: state.notes,
      }),
    },
  ),
);
