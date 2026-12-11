import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  INITIAL_HABITS,
  INITIAL_HEALTH,
  INITIAL_HEALTH_TRENDS,
  INITIAL_JOURNALS,
} from '../data/mockData';
import type {
  DailyHealthRecord,
  HabitItem,
  HealthTrendPoint,
  JournalEntry,
  VersionedState,
} from '../types/lifeos';
import { getShanghaiDateISO } from '../utils/dateTime';
import { migrateHabitsV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface HabitStoreData extends VersionedState {
  habits: HabitItem[];
  todayHealth: DailyHealthRecord;
  healthTrends: HealthTrendPoint[];
  journals: JournalEntry[];
}

export interface HabitStoreState extends HabitStoreData {
  toggleHabitDate: (habitId: string, date?: string) => void;
  addHabit: (name: string) => void;
  updateHabit: (habitId: string, name: string) => void;
  deleteHabit: (habitId: string) => void;
  updateHealth: (patch: Partial<DailyHealthRecord>) => void;
  addWater: (deltaMl: number) => void;
  addJournal: (input: {
    title: string;
    summary: string;
    mood: DailyHealthRecord['mood'];
    weather: string;
    date: string;
    imageLabel?: string;
    sleepHours?: number;
    steps?: number;
  }) => void;
  updateJournal: (
    journalId: string,
    patch: Partial<Omit<JournalEntry, 'id' | 'createdAt'>>,
  ) => void;
  deleteJournal: (journalId: string) => void;
  hydrateHabitStore: (data: Partial<HabitStoreData>) => void;
  resetHabits: () => void;
}

export const MOOD_EMOJI_MAP: Record<DailyHealthRecord['mood'], string> = {
  开心: '😄',
  良好: '😊',
  平静: '🙂',
  一般: '😐',
  疲惫: '😴',
};

const defaultHabitData: HabitStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  habits: INITIAL_HABITS,
  todayHealth: INITIAL_HEALTH,
  healthTrends: INITIAL_HEALTH_TRENDS,
  journals: INITIAL_JOURNALS,
};

export const useHabitStore = create<HabitStoreState>()(
  persist(
    (set) => ({
      ...defaultHabitData,

      toggleHabitDate: (habitId, date) =>
        set((state) => {
          const todayISO = getShanghaiDateISO();
          const targetDate = date || todayISO;
          // Disallow checking future dates
          if (targetDate > todayISO) return state;
          return {
            habits: state.habits.map((h) => {
              if (h.id !== habitId) return h;
              const exists = h.completedDates.includes(targetDate);
              return {
                ...h,
                completedDates: exists
                  ? h.completedDates.filter((d) => d !== targetDate)
                  : [...h.completedDates, targetDate],
              };
            }),
          };
        }),

      addHabit: (name) =>
        set((state) => ({
          habits: [
            ...state.habits,
            { id: `habit-${Date.now()}`, name: name.trim(), completedDates: [] },
          ],
        })),

      updateHabit: (habitId, name) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === habitId ? { ...h, name: name.trim() || h.name } : h,
          ),
        })),

      deleteHabit: (habitId) =>
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== habitId),
        })),

      updateHealth: (patch) =>
        set((state) => {
          const nextHealth: DailyHealthRecord = {
            ...state.todayHealth,
            ...patch,
            moodEmoji: patch.mood ? MOOD_EMOJI_MAP[patch.mood] : state.todayHealth.moodEmoji,
          };
          const nextTrends =
            typeof patch.sleepHours === 'number' && state.healthTrends.length > 0
              ? state.healthTrends.map((pt, idx) =>
                  idx === state.healthTrends.length - 1
                    ? { ...pt, sleepHours: patch.sleepHours as number }
                    : pt,
                )
              : state.healthTrends;
          return {
            todayHealth: nextHealth,
            healthTrends: nextTrends,
          };
        }),

      addWater: (deltaMl) =>
        set((state) => ({
          todayHealth: {
            ...state.todayHealth,
            waterMl: Math.max(0, state.todayHealth.waterMl + deltaMl),
          },
        })),

      addJournal: ({ title, summary, mood, weather, date, imageLabel, sleepHours, steps }) =>
        set((state) => {
          const entry: JournalEntry = {
            id: `j-${Date.now()}`,
            title: title.trim(),
            summary: summary.trim(),
            date,
            mood,
            weather: weather.trim() || '晴 16°C',
            imageLabel: imageLabel?.trim() || undefined,
            createdAt: new Date().toISOString(),
          };
          const nextHealth: DailyHealthRecord = {
            ...state.todayHealth,
            date,
            mood,
            moodEmoji: MOOD_EMOJI_MAP[mood],
            ...(typeof sleepHours === 'number' && !Number.isNaN(sleepHours)
              ? { sleepHours }
              : {}),
            ...(typeof steps === 'number' && !Number.isNaN(steps) ? { steps } : {}),
          };
          return {
            journals: [entry, ...state.journals],
            todayHealth: nextHealth,
          };
        }),

      updateJournal: (journalId, patch) =>
        set((state) => ({
          journals: state.journals.map((j) =>
            j.id === journalId ? { ...j, ...patch } : j,
          ),
        })),

      deleteJournal: (journalId) =>
        set((state) => ({
          journals: state.journals.filter((j) => j.id !== journalId),
        })),

      hydrateHabitStore: (data) =>
        set({
          ...defaultHabitData,
          ...data,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        }),

      resetHabits: () => set({ ...defaultHabitData }),
    }),
    {
      name: 'lifeos-habits-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<HabitStoreData>('habits', defaultHabitData, {
        1: migrateHabitsV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        habits: state.habits,
        todayHealth: state.todayHealth,
        healthTrends: state.healthTrends,
        journals: state.journals,
      }),
    },
  ),
);
