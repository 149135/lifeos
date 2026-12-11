import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Edit3,
  Flame,
  Globe,
  Plus,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ModalDialog } from '../components/common/ModalDialog';
import { useSkillStore, useUIStore } from '../store';
import type {
  SkillCategory,
  SkillCertificate,
  SkillMilestone,
  SkillTreeNode,
} from '../types/lifeos';
import { getShanghaiDateISO } from '../utils/dateTime';

const TONE_BADGE_CLASSES: Record<SkillCertificate['tone'], string> = {
  work: 'bg-module-work/15 text-module-work',
  skill: 'bg-module-skill/15 text-module-skill',
  life: 'bg-module-life/15 text-module-life',
  study: 'bg-module-study/15 text-module-study',
  brand: 'bg-brand-soft text-brand-deep',
};

const MILESTONE_DOT_CLASSES: Record<SkillMilestone['tone'], string> = {
  brand: 'bg-brand',
  skill: 'bg-module-skill',
  muted: 'bg-muted',
};

export const SkillPage: React.FC = () => {
  const dimensions = useSkillStore((s) => s.dimensions);
  const nodes = useSkillStore((s) => s.nodes);
  const certificates = useSkillStore((s) => s.certificates);
  const milestones = useSkillStore((s) => s.milestones);

  const setSkillDimension = useSkillStore((s) => s.setSkillDimension);
  const addSkillNode = useSkillStore((s) => s.addSkillNode);
  const updateSkillNode = useSkillStore((s) => s.updateSkillNode);
  const practiceSkillNode = useSkillStore((s) => s.practiceSkillNode);
  const deleteSkillNode = useSkillStore((s) => s.deleteSkillNode);
  const addCertificate = useSkillStore((s) => s.addCertificate);
  const updateCertificate = useSkillStore((s) => s.updateCertificate);
  const deleteCertificate = useSkillStore((s) => s.deleteCertificate);
  const addMilestone = useSkillStore((s) => s.addMilestone);
  const updateMilestone = useSkillStore((s) => s.updateMilestone);
  const deleteMilestone = useSkillStore((s) => s.deleteMilestone);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<'all' | SkillCategory>('all');
  const [skillQuery, setSkillQuery] = useState('');

  // Modal: Practice Log
  const [practiceModalOpen, setPracticeModalOpen] = useState(false);
  const [practiceNodeId, setPracticeNodeId] = useState(nodes[0]?.id || '');
  const [practiceDelta, setPracticeDelta] = useState('3');
  const [practiceRecordMilestone, setPracticeRecordMilestone] = useState(false);
  const [practiceNote, setPracticeNote] = useState('');

  // Modal: Radar Dimensions Editor
  const [radarModalOpen, setRadarModalOpen] = useState(false);
  const [dimDrafts, setDimDrafts] = useState<Record<string, number>>({});

  // Modal: Skill Node
  const [nodeModalOpen, setNodeModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<SkillTreeNode | null>(null);
  const [nName, setNName] = useState('');
  const [nCategory, setNCategory] = useState<SkillCategory>('技术');
  const [nLevel, setNLevel] = useState('3');
  const [nProgress, setNProgress] = useState('60');
  const [nDimId, setNDimId] = useState(dimensions[0]?.id || 'sk-1');

  // Modal: Certificate
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<SkillCertificate | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cDate, setCDate] = useState(`${todayISO.slice(0, 7).replace('-', '.')} 获得`);
  const [cTone, setCTone] = useState<SkillCertificate['tone']>('work');

  // Modal: Milestone
  const [msModalOpen, setMsModalOpen] = useState(false);
  const [editingMs, setEditingMs] = useState<SkillMilestone | null>(null);
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mDate, setMDate] = useState(todayISO);
  const [mTone, setMTone] = useState<SkillMilestone['tone']>('brand');

  // Computed radar summary
  const { avgScore, avgGrowthPercent, strongestDim, fastestDim } = useMemo(() => {
    if (dimensions.length === 0) {
      return { avgScore: 0, avgGrowthPercent: 0, strongestDim: null, fastestDim: null };
    }
    const currAvg = dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length;
    const prevAvg =
      dimensions.reduce((sum, d) => sum + d.prevQuarterScore, 0) / dimensions.length;
    const growth = prevAvg > 0 ? Number((((currAvg - prevAvg) / prevAvg) * 100).toFixed(1)) : 0;
    const strongest = [...dimensions].sort((a, b) => b.score - a.score)[0];
    const fastest = [...dimensions].sort((a, b) => b.monthlyDelta - a.monthlyDelta)[0];
    return {
      avgScore: Number(currAvg.toFixed(1)),
      avgGrowthPercent: growth,
      strongestDim: strongest,
      fastestDim: fastest,
    };
  }, [dimensions]);

  const filteredNodes = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return nodes.filter((n) => {
      if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
      if (q) {
        return n.name.toLowerCase().includes(q) || n.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [nodes, categoryFilter, skillQuery]);

  // Handlers
  const openPracticeModal = (defaultNodeId?: string) => {
    setPracticeNodeId(defaultNodeId || nodes[0]?.id || '');
    setPracticeDelta('3');
    setPracticeRecordMilestone(false);
    setPracticeNote('');
    setPracticeModalOpen(true);
  };

  const handleSubmitPractice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!practiceNodeId) return;
    const delta = Math.max(1, Math.min(20, Number(practiceDelta) || 2));
    const target = nodes.find((n) => n.id === practiceNodeId);
    practiceSkillNode(practiceNodeId, delta);
    if (practiceRecordMilestone && target) {
      addMilestone({
        title: `完成「${target.name}」专项精进`,
        description:
          practiceNote.trim() || `熟练度提升 +${delta}%，关联雷达能力同步进阶。`,
        date: todayISO,
        tone: 'skill',
      });
    }
    touchSyncedAt();
    setPracticeModalOpen(false);
  };

  const openRadarModal = () => {
    const map: Record<string, number> = {};
    dimensions.forEach((d) => {
      map[d.id] = d.score;
    });
    setDimDrafts(map);
    setRadarModalOpen(true);
  };

  const handleSaveRadar = (e: React.FormEvent) => {
    e.preventDefault();
    dimensions.forEach((d) => {
      const nextScore = dimDrafts[d.id];
      if (typeof nextScore === 'number' && nextScore !== d.score) {
        setSkillDimension(d.id, { score: nextScore });
      }
    });
    touchSyncedAt();
    setRadarModalOpen(false);
  };

  const openNewNodeModal = () => {
    setEditingNode(null);
    setNName('');
    setNCategory('技术');
    setNLevel('3');
    setNProgress('55');
    setNDimId(dimensions[0]?.id || 'sk-1');
    setNodeModalOpen(true);
  };

  const openEditNodeModal = (node: SkillTreeNode) => {
    setEditingNode(node);
    setNName(node.name);
    setNCategory(node.category);
    setNLevel(String(node.level));
    setNProgress(String(node.progress));
    setNDimId(node.dimensionId);
    setNodeModalOpen(true);
  };

  const handleSaveNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nName.trim()) return;
    if (editingNode) {
      updateSkillNode(editingNode.id, {
        name: nName.trim(),
        category: nCategory,
        level: Number(nLevel) || 3,
        progress: Number(nProgress) || 50,
        dimensionId: nDimId,
      });
    } else {
      addSkillNode({
        name: nName,
        category: nCategory,
        level: Number(nLevel) || 3,
        progress: Number(nProgress) || 50,
        dimensionId: nDimId,
      });
    }
    touchSyncedAt();
    setNodeModalOpen(false);
  };

  const openNewCertModal = () => {
    setEditingCert(null);
    setCTitle('');
    setCSubtitle('');
    setCDate(`${todayISO.slice(0, 7).replace('-', '.')} 获得`);
    setCTone('work');
    setCertModalOpen(true);
  };

  const openEditCertModal = (cert: SkillCertificate) => {
    setEditingCert(cert);
    setCTitle(cert.title);
    setCSubtitle(cert.subtitle);
    setCDate(cert.earnedDate);
    setCTone(cert.tone);
    setCertModalOpen(true);
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    if (editingCert) {
      updateCertificate(editingCert.id, {
        title: cTitle.trim(),
        subtitle: cSubtitle.trim() || '专业能力认证',
        earnedDate: cDate.trim(),
        tone: cTone,
      });
    } else {
      addCertificate({
        title: cTitle,
        subtitle: cSubtitle.trim() || '专业能力认证',
        earnedDate: cDate.trim() || `${todayISO.slice(0, 7).replace('-', '.')} 获得`,
        tone: cTone,
      });
    }
    touchSyncedAt();
    setCertModalOpen(false);
  };

  const openNewMsModal = () => {
    setEditingMs(null);
    setMTitle('');
    setMDesc('');
    setMDate(todayISO);
    setMTone('brand');
    setMsModalOpen(true);
  };

  const openEditMsModal = (ms: SkillMilestone) => {
    setEditingMs(ms);
    setMTitle(ms.title);
    setMDesc(ms.description);
    setMDate(ms.date);
    setMTone(ms.tone);
    setMsModalOpen(true);
  };

  const handleSaveMs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim() || !mDesc.trim()) return;
    if (editingMs) {
      updateMilestone(editingMs.id, {
        title: mTitle.trim(),
        description: mDesc.trim(),
        date: mDate,
        tone: mTone,
      });
    } else {
      addMilestone({
        title: mTitle,
        description: mDesc,
        date: mDate,
        tone: mTone,
      });
    }
    touchSyncedAt();
    setMsModalOpen(false);
  };

  const renderCertIcon = (tone: SkillCertificate['tone']) => {
    switch (tone) {
      case 'skill':
        return <Globe className="w-4 h-4 stroke-[1.75]" />;
      case 'life':
        return <Flame className="w-4 h-4 stroke-[1.75]" />;
      case 'study':
        return <BookOpen className="w-4 h-4 stroke-[1.75]" />;
      case 'brand':
        return <Trophy className="w-4 h-4 stroke-[1.75]" />;
      default:
        return <Award className="w-4 h-4 stroke-[1.75]" />;
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-skill shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">能力详情</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            六维能力对比评估、技能等级树、证书徽章与成长里程碑
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openRadarModal}
            className="h-9 px-3.5 rounded-control bg-surface border border-line hover:bg-subtle text-[13px] font-medium text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>评估打分</span>
          </button>
          <button
            type="button"
            onClick={() => openPracticeModal()}
            className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>记录练习</span>
          </button>
        </div>
      </div>

      {/* Top Row: Radar Chart (Left 5) + Skill Tree (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Six-Dimension Radar */}
        <section className="lg:col-span-5 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-ink">六维能力雷达图</h2>
              <p className="text-[12px] text-muted mt-0.5">本月 vs 上季度双层能力对比评估</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted shrink-0">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 bg-module-skill inline-block" />
                本月
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5 border-t border-dashed border-muted inline-block" />
                上季度
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={[...dimensions]}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <Radar
                  name="上季度"
                  dataKey="prevQuarterScore"
                  stroke="var(--color-text-secondary)"
                  strokeDasharray="4 3"
                  fill="var(--color-text-secondary)"
                  fillOpacity={0.08}
                  isAnimationActive={false}
                />
                <Radar
                  name="本月"
                  dataKey="score"
                  stroke="var(--color-skill)"
                  strokeWidth={2.2}
                  fill="var(--color-skill)"
                  fillOpacity={0.2}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* 3 Summary Stat Boxes */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-control bg-canvas border border-line text-center flex flex-col items-center gap-1">
              <span className="text-[11px] text-muted">综合评分</span>
              <span className="text-[20px] font-bold text-ink tabular-num">{avgScore}</span>
              <span className="px-1.5 py-0.5 rounded bg-status-success/12 text-status-success text-[10px] font-medium tabular-num">
                ↑ {avgGrowthPercent}%
              </span>
            </div>
            <div className="p-3 rounded-control bg-canvas border border-line text-center flex flex-col items-center gap-1">
              <span className="text-[11px] text-muted">最强能力</span>
              <span className="text-[15px] font-bold text-module-skill truncate max-w-full">
                {strongestDim?.name || '-'}
              </span>
              <span className="text-[11px] text-muted tabular-num">
                {strongestDim ? `${strongestDim.score} 分` : '-'}
              </span>
            </div>
            <div className="p-3 rounded-control bg-canvas border border-line text-center flex flex-col items-center gap-1">
              <span className="text-[11px] text-muted">成长最快</span>
              <span className="text-[15px] font-bold text-brand-deep truncate max-w-full">
                {fastestDim?.name || '-'}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-brand-soft text-brand-deep text-[10px] font-medium tabular-num">
                {fastestDim ? `+${fastestDim.monthlyDelta} 分` : '-'}
              </span>
            </div>
          </div>
        </section>

        {/* Right: Skill Tree & Level Progress */}
        <section className="lg:col-span-7 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-ink">技能树与等级进度</h2>
                <p className="text-[12px] text-muted mt-0.5">核心专业与软技能成长实时看板</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
                  {(
                    [
                      { key: 'all', label: '全部' },
                      { key: '技术', label: '技术' },
                      { key: '语言', label: '语言' },
                      { key: '软技能', label: '软技能' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategoryFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-[6px] transition-colors ${
                        categoryFilter === tab.key
                          ? 'bg-brand text-white font-medium'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="筛选技能..."
                    className="h-8 pl-8 pr-2.5 w-32 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
                  />
                </div>
                <button
                  type="button"
                  onClick={openNewNodeModal}
                  className="h-8 px-2.5 rounded-control bg-surface border border-line hover:bg-subtle text-[12px] font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增</span>
                </button>
              </div>
            </div>

            {filteredNodes.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-muted bg-canvas border border-line rounded-control">
                当前分类下暂无技能项
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {filteredNodes.map((node) => (
                  <div key={node.id} className="flex flex-col gap-1.5 group">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-medium text-ink truncate">{node.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-brand-soft text-brand-deep text-[11px] font-semibold tabular-num shrink-0">
                          Lv{node.level}
                        </span>
                        <span className="text-[11px] text-muted hidden sm:inline">
                          {node.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[12px] text-muted tabular-num">
                          <strong className="text-ink font-semibold">{node.progress}%</strong> ·{' '}
                          {node.lastPracticedAt.slice(5)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            practiceSkillNode(node.id, 2);
                            touchSyncedAt();
                          }}
                          title="快捷练习 +2%"
                          className="px-2 py-0.5 rounded bg-module-skill/15 hover:bg-module-skill/25 text-module-skill text-[11px] font-semibold inline-flex items-center gap-0.5 tabular-num"
                        >
                          <Zap className="w-3 h-3" />
                          +2%
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditNodeModal(node)}
                          aria-label={`编辑技能 ${node.name}`}
                          className="p-1 rounded text-muted hover:text-ink hover:bg-subtle"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteSkillNode(node.id);
                            touchSyncedAt();
                          }}
                          aria-label={`删除技能 ${node.name}`}
                          className="p-1 rounded text-muted hover:text-status-danger hover:bg-subtle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                      <div
                        className="h-full bg-module-skill rounded-full transition-all"
                        style={{ width: `${node.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-line text-[12px] text-muted">
            <span className="tabular-num">总计 {nodes.length} 项追踪技能</span>
            <button
              type="button"
              onClick={openNewNodeModal}
              className="text-brand-deep font-medium hover:underline"
            >
              + 扩展技能树
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Row: Certificates Wall (Left 6) + Growth Timeline (Right 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Certificates & Achievement Badges */}
        <section className="lg:col-span-6 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-ink">证书与成就徽章墙</h2>
                <p className="text-[12px] text-muted mt-0.5 tabular-num">
                  已获得 {certificates.length} 项核心认证与里程碑徽章
                </p>
              </div>
              <button
                type="button"
                onClick={openNewCertModal}
                className="h-8 px-3 rounded-control bg-canvas border border-line hover:bg-subtle text-[12px] font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加证书</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {certificates.map((cert) => (
                <article
                  key={cert.id}
                  className="p-3.5 rounded-control bg-canvas border border-line flex items-center justify-between gap-2.5 group hover:border-module-skill/50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-control flex items-center justify-center shrink-0 ${TONE_BADGE_CLASSES[cert.tone]}`}
                    >
                      {renderCertIcon(cert.tone)}
                    </div>
                    <div className="min-w-0">
                      <h3
                        title={cert.title}
                        className="text-[13px] font-semibold text-ink truncate"
                      >
                        {cert.title}
                      </h3>
                      <p
                        title={`${cert.earnedDate} · ${cert.subtitle}`}
                        className="text-[11px] text-muted line-clamp-2 leading-4 mt-0.5"
                      >
                        {cert.earnedDate} · {cert.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditCertModal(cert)}
                      aria-label={`编辑证书 ${cert.title}`}
                      className="p-1 rounded text-muted hover:text-ink hover:bg-surface"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCertificate(cert.id);
                        touchSyncedAt();
                      }}
                      aria-label={`删除证书 ${cert.title}`}
                      className="p-1 rounded text-muted hover:text-status-danger hover:bg-surface"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-line text-[12px] text-muted">
            <span>年度认证里程碑稳步推进</span>
            <span className="font-medium text-brand-deep tabular-num">
              共 {certificates.length} 枚徽章
            </span>
          </div>
        </section>

        {/* Growth Milestone Timeline */}
        <section className="lg:col-span-6 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-ink">能力成长时间线</h2>
                <p className="text-[12px] text-muted mt-0.5">关键突破与等级跃迁记录追踪</p>
              </div>
              <button
                type="button"
                onClick={openNewMsModal}
                className="h-8 px-3 rounded-control bg-brand-soft text-brand-deep hover:opacity-90 text-[12px] font-medium inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加里程碑</span>
              </button>
            </div>

            <div className="relative pl-5 flex flex-col gap-4 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[2px] before:bg-line">
              {milestones.map((ms) => (
                <article key={ms.id} className="relative flex flex-col gap-1 group">
                  <span
                    className={`w-2.5 h-2.5 rounded-full absolute -left-[20px] top-1.5 ring-4 ring-surface ${MILESTONE_DOT_CLASSES[ms.tone]}`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-ink">{ms.title}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] text-muted tabular-num">{ms.date}</span>
                      <button
                        type="button"
                        onClick={() => openEditMsModal(ms)}
                        aria-label={`编辑里程碑 ${ms.title}`}
                        className="p-1 rounded text-muted hover:text-ink hover:bg-subtle"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteMilestone(ms.id);
                          touchSyncedAt();
                        }}
                        aria-label={`删除里程碑 ${ms.title}`}
                        className="p-1 rounded text-muted hover:text-status-danger hover:bg-subtle"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[12px] text-muted leading-relaxed">{ms.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-line text-[12px] text-muted">
            <span>记录跨度 2026 年度</span>
            <span className="inline-flex items-center gap-1 text-module-skill font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              持续演进中
            </span>
          </div>
        </section>
      </div>

      {/* Modal: Record Practice */}
      <ModalDialog
        open={practiceModalOpen}
        title="记录能力练习"
        subtitle="提交后同步提升技能树进度与对应六维雷达评分（联动总览页）"
        onClose={() => setPracticeModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmitPractice} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            选择练习技能
            <select
              value={practiceNodeId}
              onChange={(e) => setPracticeNodeId(e.target.value)}
              className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}（Lv{n.level} · {n.progress}%）
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            本次进度提升（%）
            <input
              type="number"
              min="1"
              max="20"
              value={practiceDelta}
              onChange={(e) => setPracticeDelta(e.target.value)}
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex items-center gap-2 text-[13px] text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={practiceRecordMilestone}
              onChange={(e) => setPracticeRecordMilestone(e.target.checked)}
              className="w-4 h-4 accent-brand rounded"
            />
            同时记录一条成长里程碑
          </label>
          {practiceRecordMilestone && (
            <textarea
              rows={3}
              value={practiceNote}
              onChange={(e) => setPracticeNote(e.target.value)}
              placeholder="简述本次突破或收获..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPracticeModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              提交练习
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Edit Six-Dimension Radar Scores */}
      <ModalDialog
        open={radarModalOpen}
        title="调整六维能力评分"
        subtitle="调整后实时重绘本页与总览控制台六维雷达图"
        onClose={() => setRadarModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveRadar} className="flex flex-col gap-3.5">
          {dimensions.map((dim) => {
            const val = dimDrafts[dim.id] ?? dim.score;
            return (
              <div key={dim.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">{dim.name}</span>
                  <span className="font-semibold text-module-skill tabular-num">{val} / 100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) =>
                    setDimDrafts((prev) => ({ ...prev, [dim.id]: Number(e.target.value) }))
                  }
                  className="w-full accent-module-skill cursor-pointer"
                />
              </div>
            );
          })}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRadarModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              保存评分
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Skill Node */}
      <ModalDialog
        open={nodeModalOpen}
        title={editingNode ? '编辑技能项' : '新增技能树节点'}
        subtitle="将具体技能关联至六维能力雷达图，实现练习联动"
        onClose={() => setNodeModalOpen(false)}
      >
        <form onSubmit={handleSaveNode} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            技能名称
            <input
              type="text"
              required
              autoFocus
              value={nName}
              onChange={(e) => setNName(e.target.value)}
              placeholder="例如：Rust 高性能系统开发"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              技能分类
              <select
                value={nCategory}
                onChange={(e) => setNCategory(e.target.value as SkillCategory)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                <option value="技术">技术</option>
                <option value="语言">语言</option>
                <option value="软技能">软技能</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              关联雷达维度
              <select
                value={nDimId}
                onChange={(e) => setNDimId(e.target.value)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                {dimensions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              当前等级 (Lv1-Lv5)
              <input
                type="number"
                min="1"
                max="5"
                value={nLevel}
                onChange={(e) => setNLevel(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              熟练度 (%)
              <input
                type="number"
                min="0"
                max="100"
                value={nProgress}
                onChange={(e) => setNProgress(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setNodeModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingNode ? '保存修改' : '添加技能'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Certificate */}
      <ModalDialog
        open={certModalOpen}
        title={editingCert ? '编辑证书 / 成就徽章' : '添加证书 / 成就徽章'}
        onClose={() => setCertModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveCert} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            徽章 / 证书名称
            <input
              type="text"
              required
              autoFocus
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="例如：CKA Kubernetes 认证"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            简介备注
            <input
              type="text"
              value={cSubtitle}
              onChange={(e) => setCSubtitle(e.target.value)}
              placeholder="例如：云原生集群架构与运维认证"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              获得日期
              <input
                type="text"
                value={cDate}
                onChange={(e) => setCDate(e.target.value)}
                placeholder="2026.12 获得"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              徽章色系
              <select
                value={cTone}
                onChange={(e) => setCTone(e.target.value as SkillCertificate['tone'])}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                <option value="work">技术蓝</option>
                <option value="skill">成长橙</option>
                <option value="life">健康绿</option>
                <option value="study">学术紫</option>
                <option value="brand">主题靛</option>
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCertModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingCert ? '保存修改' : '添加徽章'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Milestone */}
      <ModalDialog
        open={msModalOpen}
        title={editingMs ? '编辑成长里程碑' : '添加成长里程碑'}
        onClose={() => setMsModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveMs} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            里程碑标题
            <input
              type="text"
              required
              autoFocus
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder="例如：独立主导跨团队架构升级"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              达成日期
              <input
                type="date"
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              节点颜色
              <select
                value={mTone}
                onChange={(e) => setMTone(e.target.value as SkillMilestone['tone'])}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                <option value="brand">重要突破（蓝）</option>
                <option value="skill">等级晋升（橙）</option>
                <option value="muted">常规记录（灰）</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            详细说明
            <textarea
              rows={3}
              required
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
              placeholder="描述突破成果与量化指标..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setMsModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingMs ? '保存修改' : '添加里程碑'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
