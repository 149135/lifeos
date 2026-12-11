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
import { getShanghaiHHMM } from '../utils/dateTime';
import { migrateUIV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface UIStoreData extends VersionedState {
  theme: ThemeMode;
  /** Version string the user has acknowledged in the release onboarding modal */
  lastSeenVersion: string | null;
  hiddenModules: DashboardCardKey[];
  /** Stores each hidden module's original index so restoring returns it to its exact position */
  hiddenPositions: Partial<Record<DashboardCardKey, number>>;
  moduleOrder: DashboardCardKey[];
  roadmapSuggestions: RoadmapItem[];
  lastSyncedAt: string;
}

export interface UIStoreState extends UIStoreData {
  quickRecordOpen: boolean;
  quickRecordTab: QuickRecordTab;
  searchModalOpen: boolean;
  mobileNavOpen: boolean;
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
  setMobileNavOpen: (open: boolean) => void;
  touchSyncedAt: () => void;
  hydrateUIStore: (data: Partial<UIStoreData>) => void;
  resetUI: () => void;
}

const defaultUIData: UIStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  theme: 'light',
  lastSeenVersion: null,
  hiddenModules: [],
  hiddenPositions: {},
  moduleOrder: [...DEFAULT_DASHBOARD_ORDER],
  roadmapSuggestions: [],
  lastSyncedAt: getShanghaiHHMM(),
};

export const useUIStore = create<UIStoreState>()(
  persist(
    (set) => ({
      ...defaultUIData,
      quickRecordOpen: false,
      quickRecordTab: 'task',
      searchModalOpen: false,
      mobileNavOpen: false,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      setTheme: (theme) => set({ theme }),

      markVersionSeen: (version) => set({ lastSeenVersion: version }),

      reopenOnboarding: () => set({ lastSeenVersion: null }),

      toggleHideModule: (key) =>
        set((state) => {
          const isCurrentlyHidden = state.hiddenModules.includes(key);
          if (!isCurrentlyHidden) {
            // Hiding: record original index in moduleOrder so restoration returns it cleanly
            const currentIdx = state.moduleOrder.indexOf(key);
            return {
              hiddenModules: [...state.hiddenModules, key],
              hiddenPositions: {
                ...state.hiddenPositions,
                [key]: currentIdx >= 0 ? currentIdx : DEFAULT_DASHBOARD_ORDER.indexOf(key),
              },
            };
          }

          // Restoring: place back at its saved original index in moduleOrder
          const savedIdx = state.hiddenPositions[key];
          const nextOrder = state.moduleOrder.filter((k) => k !== key);
          const insertIdx =
            typeof savedIdx === 'number'
              ? Math.max(0, Math.min(nextOrder.length, savedIdx))
              : Math.max(
                  0,
                  Math.min(nextOrder.length, DEFAULT_DASHBOARD_ORDER.indexOf(key)),
                );
          nextOrder.splice(insertIdx, 0, key);

          const nextPositions = { ...state.hiddenPositions };
          delete nextPositions[key];

          return {
            hiddenModules: state.hiddenModules.filter((k) => k !== key),
            hiddenPositions: nextPositions,
            moduleOrder: nextOrder,
          };
        }),

      showAllModules: () =>
        set((state) => {
          if (state.hiddenModules.length === 0) return state;
          const nextOrder = state.moduleOrder.filter(
            (k) => !state.hiddenModules.includes(k),
          );
          // Re-insert hidden modules sorted by their saved original indices ascending
          const toRestore = [...state.hiddenModules].sort((a, b) => {
            const idxA = state.hiddenPositions[a] ?? DEFAULT_DASHBOARD_ORDER.indexOf(a);
            const idxB = state.hiddenPositions[b] ?? DEFAULT_DASHBOARD_ORDER.indexOf(b);
            return idxA - idxB;
          });
          toRestore.forEach((key) => {
            const targetIdx =
              state.hiddenPositions[key] ?? DEFAULT_DASHBOARD_ORDER.indexOf(key);
            const clamped = Math.max(0, Math.min(nextOrder.length, targetIdx));
            nextOrder.splice(clamped, 0, key);
          });
          return {
            hiddenModules: [],
            hiddenPositions: {},
            moduleOrder: nextOrder,
          };
        }),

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
          const visible = state.moduleOrder.filter(
            (k) => !state.hiddenModules.includes(k),
          );
          const visIdx = visible.indexOf(key);
          const targetVisIdx = visIdx + delta;
          if (visIdx === -1 || targetVisIdx < 0 || targetVisIdx >= visible.length) {
            return state;
          }
          const swapTarget = visible[targetVisIdx];
          const next = [...state.moduleOrder];
          const idxA = next.indexOf(key);
          const idxB = next.indexOf(swapTarget);
          [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
          return { moduleOrder: next };
        }),

      resetDashboardLayout: () =>
        set({
          hiddenModules: [],
          hiddenPositions: {},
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

      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),

      touchSyncedAt: () => set({ lastSyncedAt: getShanghaiHHMM() }),

      hydrateUIStore: (data) =>
        set({
          ...defaultUIData,
          ...data,
          hiddenPositions: data.hiddenPositions ?? {},
          moduleOrder:
            Array.isArray(data.moduleOrder) && data.moduleOrder.length > 0
              ? data.moduleOrder
              : [...DEFAULT_DASHBOARD_ORDER],
          schemaVersion: CURRENT_SCHEMA_VERSION,
          lastSyncedAt: getShanghaiHHMM(),
        }),

      resetUI: () => set({ ...defaultUIData, lastSyncedAt: getShanghaiHHMM() }),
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
        hiddenPositions: state.hiddenPositions,
        moduleOrder: state.moduleOrder,
        roadmapSuggestions: state.roadmapSuggestions,
        lastSyncedAt: state.lastSyncedAt,
      }),
    },
  ),
);
