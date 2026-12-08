import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RoadmapItem } from '../config/changelog';
import {
  DEFAULT_DASHBOARD_ORDER,
  type DashboardCardKey,
  type QuickRecordTab,
  type ThemeMode,
  type VersionedState,
} from '../types/lifeos';
import { migrateUIV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface UIStoreData extends VersionedState {
  theme: ThemeMode;
  /** Version string the user has acknowledged in the release onboarding card (e.g. 'v2.0') */
  lastSeenVersion: string | null;
  hiddenModules: DashboardCardKey[];
  moduleOrder: DashboardCardKey[];
  roadmapSuggestions: RoadmapItem[];
  lastSyncedAt: string;
}

export interface UIStoreState extends UIStoreData {
  quickRecordOpen: boolean;
  quickRecordTab: QuickRecordTab;
  searchModalOpen: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  markVersionSeen: (version: string) => void;
  reopenOnboarding: () => void;
  toggleHideModule: (key: DashboardCardKey) => void;
  showAllModules: () => void;
  reorderModules: (fromKey: DashboardCardKey, toKey: DashboardCardKey) => void;
  moveModuleByOffset: (key: DashboardCardKey, delta: -1 | 1) => void;
  resetDashboardLayout: () => void;
  addRoadmapSuggestion: (title: string, tag: string) => void;
  openQuickRecord: (tab?: QuickRecordTab) => void;
  closeQuickRecord: () => void;
  setSearchModalOpen: (open: boolean) => void;
  touchSyncedAt: () => void;
  hydrateUIStore: (data: Partial<UIStoreData>) => void;
  resetUI: () => void;
}

function getCurrentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const defaultUIData: UIStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  theme: 'light',
  lastSeenVersion: null,
  hiddenModules: [],
  moduleOrder: [...DEFAULT_DASHBOARD_ORDER],
  roadmapSuggestions: [],
  lastSyncedAt: getCurrentHHMM(),
};

export const useUIStore = create<UIStoreState>()(
  persist(
    (set) => ({
      ...defaultUIData,
      quickRecordOpen: false,
      quickRecordTab: 'task',
      searchModalOpen: false,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      setTheme: (theme) => set({ theme }),

      markVersionSeen: (version) => set({ lastSeenVersion: version }),

      reopenOnboarding: () => set({ lastSeenVersion: null }),

      toggleHideModule: (key) =>
        set((state) => ({
          hiddenModules: state.hiddenModules.includes(key)
            ? state.hiddenModules.filter((k) => k !== key)
            : [...state.hiddenModules, key],
        })),

      showAllModules: () => set({ hiddenModules: [] }),

      reorderModules: (fromKey, toKey) =>
        set((state) => {
          if (fromKey === toKey) return state;
          const next = [...state.moduleOrder];
          const fromIdx = next.indexOf(fromKey);
          const toIdx = next.indexOf(toKey);
          if (fromIdx === -1 || toIdx === -1) return state;
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          return { moduleOrder: next };
        }),

      moveModuleByOffset: (key, delta) =>
        set((state) => {
          const next = [...state.moduleOrder];
          const idx = next.indexOf(key);
          const targetIdx = idx + delta;
          if (idx === -1 || targetIdx < 0 || targetIdx >= next.length) return state;
          [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
          return { moduleOrder: next };
        }),

      resetDashboardLayout: () =>
        set({
          hiddenModules: [],
          moduleOrder: [...DEFAULT_DASHBOARD_ORDER],
        }),

      addRoadmapSuggestion: (title, tag) =>
        set((state) => ({
          roadmapSuggestions: [
            {
              id: `rm-user-${Date.now()}`,
              status: 'planned',
              tag,
              title,
            },
            ...state.roadmapSuggestions,
          ],
        })),

      openQuickRecord: (tab = 'task') =>
        set({ quickRecordOpen: true, quickRecordTab: tab }),

      closeQuickRecord: () => set({ quickRecordOpen: false }),

      setSearchModalOpen: (open) => set({ searchModalOpen: open }),

      touchSyncedAt: () => set({ lastSyncedAt: getCurrentHHMM() }),

      hydrateUIStore: (data) =>
        set({
          ...defaultUIData,
          ...data,
          moduleOrder:
            Array.isArray(data.moduleOrder) && data.moduleOrder.length > 0
              ? data.moduleOrder
              : [...DEFAULT_DASHBOARD_ORDER],
          schemaVersion: CURRENT_SCHEMA_VERSION,
          lastSyncedAt: getCurrentHHMM(),
        }),

      resetUI: () => set({ ...defaultUIData, lastSyncedAt: getCurrentHHMM() }),
    }),
    {
      name: 'lifeos-ui-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<UIStoreData>('ui', defaultUIData, {
        1: migrateUIV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        theme: state.theme,
        lastSeenVersion: state.lastSeenVersion,
        hiddenModules: state.hiddenModules,
        moduleOrder: state.moduleOrder,
        roadmapSuggestions: state.roadmapSuggestions,
        lastSyncedAt: state.lastSyncedAt,
      }),
    },
  ),
);
