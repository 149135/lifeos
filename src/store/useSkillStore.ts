import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  formatDateISO,
  INITIAL_CERTIFICATES,
  INITIAL_MILESTONES,
  INITIAL_SKILL_NODES,
  INITIAL_SKILLS,
} from '../data/mockData';
import type {
  SkillCategory,
  SkillCertificate,
  SkillDimension,
  SkillMilestone,
  SkillTreeNode,
  VersionedState,
} from '../types/lifeos';
import { migrateSkillsV1ToV2 } from './migrations';
import { CURRENT_SCHEMA_VERSION, createVersionedMigrate } from './schema';

export interface SkillStoreData extends VersionedState {
  dimensions: SkillDimension[];
  nodes: SkillTreeNode[];
  certificates: SkillCertificate[];
  milestones: SkillMilestone[];
}

export interface SkillStoreState extends SkillStoreData {
  updateSkillScore: (skillId: string, delta: number) => void;
  setSkillDimension: (
    skillId: string,
    patch: Partial<Pick<SkillDimension, 'name' | 'score' | 'prevQuarterScore' | 'monthlyDelta'>>,
  ) => void;
  addSkillNode: (input: {
    name: string;
    category: SkillCategory;
    level: number;
    progress: number;
    dimensionId: string;
  }) => void;
  updateSkillNode: (
    nodeId: string,
    patch: Partial<Omit<SkillTreeNode, 'id'>>,
  ) => void;
  practiceSkillNode: (nodeId: string, deltaProgress?: number) => void;
  deleteSkillNode: (nodeId: string) => void;
  addCertificate: (input: Omit<SkillCertificate, 'id'>) => void;
  updateCertificate: (certId: string, patch: Partial<Omit<SkillCertificate, 'id'>>) => void;
  deleteCertificate: (certId: string) => void;
  addMilestone: (input: Omit<SkillMilestone, 'id'>) => void;
  updateMilestone: (milestoneId: string, patch: Partial<Omit<SkillMilestone, 'id'>>) => void;
  deleteMilestone: (milestoneId: string) => void;
  hydrateSkillStore: (data: Partial<SkillStoreData>) => void;
  resetSkills: () => void;
}

function nowStamp(): string {
  const now = new Date();
  return `${formatDateISO(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const defaultSkillData: SkillStoreData = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  dimensions: INITIAL_SKILLS,
  nodes: INITIAL_SKILL_NODES,
  certificates: INITIAL_CERTIFICATES,
  milestones: INITIAL_MILESTONES,
};

export const useSkillStore = create<SkillStoreState>()(
  persist(
    (set) => ({
      ...defaultSkillData,

      updateSkillScore: (skillId, delta) =>
        set((state) => {
          const stamp = nowStamp();
          return {
            dimensions: state.dimensions.map((d) =>
              d.id === skillId
                ? {
                    ...d,
                    score: Math.max(0, Math.min(100, d.score + delta)),
                    monthlyDelta: d.monthlyDelta + delta,
                    lastPracticedAt: stamp,
                  }
                : d,
            ),
          };
        }),

      setSkillDimension: (skillId, patch) =>
        set((state) => ({
          dimensions: state.dimensions.map((d) => {
            if (d.id !== skillId) return d;
            const nextScore =
              typeof patch.score === 'number'
                ? Math.max(0, Math.min(100, Math.round(patch.score)))
                : d.score;
            const diff = nextScore - d.score;
            return {
              ...d,
              ...patch,
              score: nextScore,
              monthlyDelta:
                typeof patch.monthlyDelta === 'number'
                  ? patch.monthlyDelta
                  : d.monthlyDelta + diff,
              lastPracticedAt: nowStamp(),
            };
          }),
        })),

      addSkillNode: ({ name, category, level, progress, dimensionId }) =>
        set((state) => ({
          nodes: [
            {
              id: `sn-${Date.now()}`,
              name: name.trim(),
              category,
              level: Math.max(1, Math.min(5, Math.round(level))),
              progress: Math.max(0, Math.min(100, Math.round(progress))),
              dimensionId,
              lastPracticedAt: nowStamp(),
            },
            ...state.nodes,
          ],
        })),

      updateSkillNode: (nodeId, patch) =>
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === nodeId
              ? {
                  ...n,
                  ...patch,
                  level:
                    typeof patch.level === 'number'
                      ? Math.max(1, Math.min(5, Math.round(patch.level)))
                      : n.level,
                  progress:
                    typeof patch.progress === 'number'
                      ? Math.max(0, Math.min(100, Math.round(patch.progress)))
                      : n.progress,
                  lastPracticedAt: nowStamp(),
                }
              : n,
          ),
        })),

      practiceSkillNode: (nodeId, deltaProgress = 2) =>
        set((state) => {
          const target = state.nodes.find((n) => n.id === nodeId);
          if (!target) return state;
          const stamp = nowStamp();
          const nextProgress = Math.min(100, target.progress + deltaProgress);
          const nextLevel = Math.min(5, Math.max(target.level, Math.ceil(nextProgress / 20)));
          return {
            nodes: state.nodes.map((n) =>
              n.id === nodeId
                ? { ...n, progress: nextProgress, level: nextLevel, lastPracticedAt: stamp }
                : n,
            ),
            dimensions: state.dimensions.map((d) =>
              d.id === target.dimensionId
                ? {
                    ...d,
                    score: Math.min(100, d.score + 1),
                    monthlyDelta: d.monthlyDelta + 1,
                    lastPracticedAt: stamp,
                  }
                : d,
            ),
          };
        }),

      deleteSkillNode: (nodeId) =>
        set((state) => ({
          nodes: state.nodes.filter((n) => n.id !== nodeId),
        })),

      addCertificate: (input) =>
        set((state) => ({
          certificates: [
            { id: `cert-${Date.now()}`, ...input, title: input.title.trim(), subtitle: input.subtitle.trim() },
            ...state.certificates,
          ],
        })),

      updateCertificate: (certId, patch) =>
        set((state) => ({
          certificates: state.certificates.map((c) =>
            c.id === certId ? { ...c, ...patch } : c,
          ),
        })),

      deleteCertificate: (certId) =>
        set((state) => ({
          certificates: state.certificates.filter((c) => c.id !== certId),
        })),

      addMilestone: (input) =>
        set((state) => ({
          milestones: [
            { id: `ms-${Date.now()}`, ...input, title: input.title.trim(), description: input.description.trim() },
            ...state.milestones,
          ],
        })),

      updateMilestone: (milestoneId, patch) =>
        set((state) => ({
          milestones: state.milestones.map((m) =>
            m.id === milestoneId ? { ...m, ...patch } : m,
          ),
        })),

      deleteMilestone: (milestoneId) =>
        set((state) => ({
          milestones: state.milestones.filter((m) => m.id !== milestoneId),
        })),

      hydrateSkillStore: (data) =>
        set({
          ...defaultSkillData,
          ...data,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        }),

      resetSkills: () => set({ ...defaultSkillData }),
    }),
    {
      name: 'lifeos-skills-store',
      version: CURRENT_SCHEMA_VERSION,
      migrate: createVersionedMigrate<SkillStoreData>('skills', defaultSkillData, {
        1: migrateSkillsV1ToV2,
      }),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        dimensions: state.dimensions,
        nodes: state.nodes,
        certificates: state.certificates,
        milestones: state.milestones,
      }),
    },
  ),
);
