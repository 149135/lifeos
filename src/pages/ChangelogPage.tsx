import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bug,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { ModalDialog } from '../components/common/ModalDialog';
import {
  CHANGELOG_RELEASES,
  CURRENT_RELEASE,
  CURRENT_VERSION,
  INITIAL_ROADMAP_ITEMS,
  type RoadmapItem,
} from '../config/changelog';
import { useUIStore } from '../store';

export const ChangelogPage: React.FC = () => {
  const navigate = useNavigate();
  const markVersionSeen = useUIStore((s) => s.markVersionSeen);
  const roadmapSuggestions = useUIStore((s) => s.roadmapSuggestions);
  const addRoadmapSuggestion = useUIStore((s) => s.addRoadmapSuggestion);

  const [selectedVersion, setSelectedVersion] = useState<string>(CURRENT_RELEASE.version);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Suggest feature modal
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [suggestTag, setSuggestTag] = useState('用户建议 · 社区反馈');
  const [suggestTitle, setSuggestTitle] = useState('');

  // Mark current release changelog as read when visiting /changelog
  useEffect(() => {
    markVersionSeen(CURRENT_VERSION);
  }, [markVersionSeen]);

  const activeRelease =
    CHANGELOG_RELEASES.find((r) => r.version === selectedVersion) ?? CURRENT_RELEASE;

  const allRoadmapItems: RoadmapItem[] = [
    ...roadmapSuggestions,
    ...INITIAL_ROADMAP_ITEMS,
  ];
  const plannedItems = allRoadmapItems.filter((i) => i.status === 'planned');
  const inProgressItems = allRoadmapItems.filter((i) => i.status === 'in_progress');
  const shippedItems = allRoadmapItems.filter((i) => i.status === 'shipped');

  const handleSubmitSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestTitle.trim()) return;
    addRoadmapSuggestion(suggestTitle.trim(), suggestTag.trim() || '用户建议');
    setSuggestTitle('');
    setSuggestModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Top Release Highlight Banner Card */}
      {!bannerDismissed && (
        <section className="relative overflow-hidden bg-surface border border-line rounded-card p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-brand">
          <div className="flex flex-col gap-2 pl-2">
            <span className="inline-flex items-center w-fit px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-tint-text text-[11px] font-semibold">
              NEW · {CURRENT_RELEASE.version} 正式版
            </span>
            <h1 className="text-[22px] leading-7 font-bold text-ink">
              {CURRENT_RELEASE.bannerTitle || `LifeOS ${CURRENT_RELEASE.version} 已发布`}
            </h1>
            <p className="text-[13px] text-muted leading-6 max-w-2xl">
              {CURRENT_RELEASE.bannerHighlight || CURRENT_RELEASE.summary}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 pl-2 md:pl-0">
            <button
              type="button"
              onClick={() => {
                markVersionSeen(CURRENT_VERSION);
                navigate('/');
              }}
              className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium transition-opacity whitespace-nowrap"
            >
              立即体验
            </button>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="h-9 px-4 rounded-control bg-surface border border-line hover:bg-subtle text-[13px] font-medium text-muted hover:text-ink transition-colors whitespace-nowrap"
            >
              稍后再说
            </button>
          </div>
        </section>
      )}

      {/* 2. Middle 2-Column Split: Left Version Timeline + Right Release Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Vertical Version Timeline */}
        <section className="lg:col-span-4 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">版本时间线</h2>
            <p className="text-[12px] text-muted mt-0.5 tabular-num">
              共 {CHANGELOG_RELEASES.length} 个正式版本 · 点击切换详情
            </p>
          </div>

          <div className="relative pl-5 flex flex-col gap-3.5 before:content-[''] before:absolute before:left-[5px] before:top-4 before:bottom-4 before:w-[2px] before:bg-line">
            {CHANGELOG_RELEASES.map((release) => {
              const isSelected = release.version === activeRelease.version;
              return (
                <button
                  key={release.version}
                  type="button"
                  onClick={() => setSelectedVersion(release.version)}
                  className={`relative text-left rounded-card p-4 border transition-all ${
                    isSelected
                      ? 'bg-insight-bg border-brand/50 ring-1 ring-brand/25'
                      : 'bg-canvas border-line hover:border-brand/40'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full absolute -left-[20px] top-5 ring-4 ring-surface ${
                      isSelected ? 'bg-brand' : 'bg-muted/60'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[16px] font-bold tabular-num ${
                        isSelected ? 'text-brand-deep' : 'text-ink'
                      }`}
                    >
                      {release.version}
                    </span>
                    {release.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-semibold">
                        当前
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-muted mt-1 tabular-num">
                    {release.releaseDate}
                  </div>
                  <p className="text-[12px] text-ink/85 leading-relaxed mt-2">
                    {release.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Current Selected Version Details */}
        <section className="lg:col-span-8 bg-surface border border-line rounded-card p-6 shadow-card flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[18px] font-bold text-ink">
                {activeRelease.version} 更新详情
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-tint-text text-[11px] font-semibold tabular-num">
                {activeRelease.semver}
              </span>
            </div>
            <span className="text-[12px] text-muted tabular-num">
              发布于 {activeRelease.releaseDate}
            </span>
          </div>

          {/* Group 1: ✨ 新功能 */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-module-finance stroke-[2]" />
              <h3 className="text-[14px] font-semibold text-ink">✨ 新功能</h3>
              <span className="px-2 py-0.2 rounded-full bg-subtle text-muted text-[11px] font-medium tabular-num">
                {activeRelease.features.length}
              </span>
            </div>
            <ol className="flex flex-col gap-3 pl-5">
              {activeRelease.features.map((item, idx) => (
                <li key={item.title} className="text-[13px]">
                  <div className="font-semibold text-ink">
                    {idx + 1}. {item.title}
                  </div>
                  <p className="text-muted leading-relaxed mt-0.5">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Group 2: ⚡ 优化 */}
          <div className="flex flex-col gap-3 pt-4 border-t border-line">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-module-skill stroke-[2]" />
              <h3 className="text-[14px] font-semibold text-ink">⚡ 优化</h3>
              <span className="px-2 py-0.2 rounded-full bg-subtle text-muted text-[11px] font-medium tabular-num">
                {activeRelease.improvements.length}
              </span>
            </div>
            <ol className="flex flex-col gap-3 pl-5">
              {activeRelease.improvements.map((item, idx) => (
                <li key={item.title} className="text-[13px]">
                  <div className="font-semibold text-ink">
                    {idx + 1}. {item.title}
                  </div>
                  <p className="text-muted leading-relaxed mt-0.5">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Group 3: 🐞 修复 */}
          <div className="flex flex-col gap-3 pt-4 border-t border-line">
            <div className="flex items-center gap-2">
              <Bug className="w-4 h-4 text-status-danger stroke-[2]" />
              <h3 className="text-[14px] font-semibold text-ink">🐞 修复</h3>
              <span className="px-2 py-0.2 rounded-full bg-subtle text-muted text-[11px] font-medium tabular-num">
                {activeRelease.fixes.length}
              </span>
            </div>
            <ol className="flex flex-col gap-3 pl-5">
              {activeRelease.fixes.map((item, idx) => (
                <li key={item.title} className="text-[13px]">
                  <div className="font-semibold text-ink">
                    {idx + 1}. {item.title}
                  </div>
                  <p className="text-muted leading-relaxed mt-0.5">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* 3. Bottom Full-Width Roadmap 3-Column Board */}
      <section className="bg-surface border border-line rounded-card p-6 shadow-card flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-bold text-ink">路线图 Roadmap</h2>
            <p className="text-[12px] text-muted mt-0.5">
              公开产品演进计划，持续迭代打磨体验
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSuggestModalOpen(true)}
            className="h-9 px-3.5 rounded-control bg-surface border border-line hover:bg-subtle text-[13px] font-medium text-ink inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>提交功能建议</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: 计划中 */}
          <div className="rounded-card bg-canvas border border-line p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink tabular-num">
                计划中 ({plannedItems.length})
              </span>
              <Clock className="w-4 h-4 text-muted" />
            </div>
            <div className="flex flex-col gap-2.5">
              {plannedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface border border-line rounded-control p-3.5 shadow-card flex flex-col gap-2"
                >
                  <span className="w-fit px-2 py-0.5 rounded bg-subtle text-[11px] text-muted">
                    {item.tag}
                  </span>
                  <div className="text-[13px] font-medium text-ink leading-snug">
                    {item.title}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: 开发中 */}
          <div className="rounded-card bg-canvas border border-line p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink tabular-num">
                开发中 ({inProgressItems.length})
              </span>
              <TrendingUp className="w-4 h-4 text-brand" />
            </div>
            <div className="flex flex-col gap-2.5">
              {inProgressItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface border border-line rounded-control p-3.5 shadow-card flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-brand-soft text-brand-deep text-[11px] font-medium">
                      {item.tag}
                    </span>
                    {typeof item.progress === 'number' && (
                      <span className="text-[11px] text-muted font-medium tabular-num">
                        {item.progress}%
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] font-medium text-ink leading-snug">
                    {item.title}
                  </div>
                  {typeof item.progress === 'number' && (
                    <div className="w-full h-1.5 bg-track rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-brand rounded-full"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: 已上线 */}
          <div className="rounded-card bg-canvas border border-line p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink tabular-num">
                已上线 ({shippedItems.length})
              </span>
              <CheckCircle2 className="w-4 h-4 text-status-success" />
            </div>
            <div className="flex flex-col gap-2.5">
              {shippedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface border border-line rounded-control p-3.5 shadow-card flex flex-col gap-2"
                >
                  <span className="w-fit px-2 py-0.5 rounded bg-status-success/12 text-status-success text-[11px] font-medium">
                    {item.tag}
                  </span>
                  <div className="text-[13px] font-medium text-ink leading-snug">
                    {item.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal: Submit Roadmap Feature Suggestion */}
      <ModalDialog
        open={suggestModalOpen}
        title="提交功能建议"
        subtitle="提交后会加入路线图「计划中」列表并保存在本地"
        onClose={() => setSuggestModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmitSuggestion} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            功能名称 / 需求描述
            <input
              type="text"
              required
              autoFocus
              value={suggestTitle}
              onChange={(e) => setSuggestTitle(e.target.value)}
              placeholder="例如：支持番茄钟专注计时器联动学习时长"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            分类标签
            <input
              type="text"
              value={suggestTag}
              onChange={(e) => setSuggestTag(e.target.value)}
              placeholder="例如：效率工具 · 计划中"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSuggestModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              加入计划中
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
