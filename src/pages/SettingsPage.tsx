import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Eye,
  Moon,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { CURRENT_VERSION } from '../config/changelog';
import {
  CURRENT_SCHEMA_VERSION,
  useFinanceStore,
  useHabitStore,
  useSkillStore,
  useStudyStore,
  useTaskStore,
  useUIStore,
} from '../store';
import {
  applyLifeOSBackup,
  buildLifeOSBackupPayload,
  downloadLifeOSBackup,
  parseLifeOSBackup,
  resetAllLifeOSData,
  type BackupSummary,
  type LifeOSBackupPayload,
} from '../utils/backup';

export const SettingsPage: React.FC = () => {
  const tasksCount = useTaskStore((s) => s.tasks.length);
  const projectsCount = useTaskStore((s) => s.projects.length);
  const studyLogsCount = useStudyStore((s) => s.logs.length);
  const studyItemsCount = useStudyStore((s) => s.items.length);
  const habitsCount = useHabitStore((s) => s.habits.length);
  const journalsCount = useHabitStore((s) => s.journals.length);
  const skillNodesCount = useSkillStore((s) => s.nodes.length);
  const transactionsCount = useFinanceStore((s) => s.transactions.length);
  const assetsCount = useFinanceStore((s) => s.assets.length);

  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const hiddenModules = useUIStore((s) => s.hiddenModules);
  const showAllModules = useUIStore((s) => s.showAllModules);
  const resetDashboardLayout = useUIStore((s) => s.resetDashboardLayout);
  const lastSeenVersion = useUIStore((s) => s.lastSeenVersion);
  const reopenOnboarding = useUIStore((s) => s.reopenOnboarding);
  const onboardingDismissed = lastSeenVersion === CURRENT_VERSION;

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    filename: string;
    payload: LifeOSBackupPayload;
    summary: BackupSummary;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleExportDownload = () => {
    const { filename, bytes } = downloadLifeOSBackup();
    const kb = (bytes / 1024).toFixed(1);
    setStatusMessage({
      type: 'success',
      text: `已导出完整数据备份：${filename}（${kb} KB · Schema v${CURRENT_SCHEMA_VERSION}）`,
    });
  };

  const handleCopyJson = async () => {
    try {
      const payload = buildLifeOSBackupPayload();
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setStatusMessage({
        type: 'success',
        text: '已将完整 JSON 备份数据复制到剪贴板。',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: '剪贴板写入受限，请直接使用「导出数据（JSON）」按钮下载文件。',
      });
    }
  };

  const handleFileObject = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const { payload, summary } = parseLifeOSBackup(text);
        setPendingImport({ filename: file.name, payload, summary });
        setStatusMessage(null);
      } catch (err) {
        setPendingImport(null);
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : '导入文件校验失败。',
        });
      }
    };
    reader.onerror = () => {
      setStatusMessage({ type: 'error', text: '读取本地文件失败，请重试。' });
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    applyLifeOSBackup(pendingImport.payload);
    setStatusMessage({
      type: 'success',
      text: `已成功导入「${pendingImport.filename}」（Schema v${pendingImport.summary.schemaVersion} → v${CURRENT_SCHEMA_VERSION}），所有模块数据已实时更新。`,
    });
    setPendingImport(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleResetAll = () => {
    resetAllLifeOSData();
    setConfirmReset(false);
    setPendingImport(null);
    setStatusMessage({
      type: 'success',
      text: '已恢复全部模块的初始示例数据。',
    });
  };

  return (
    <div className="flex flex-col gap-5 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <SettingsIcon className="w-5 h-5 text-brand stroke-[1.75]" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">系统设置</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-deep text-[11px] font-semibold tabular-num">
              Schema v{CURRENT_SCHEMA_VERSION}
            </span>
          </div>
          <p className="text-[13px] text-muted mt-1">
            管理本地持久化数据备份与跨设备迁移（JSON 导出 / 导入），以及界面外观偏好
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          role="status"
          className={`px-4 py-3 rounded-card border flex items-center gap-2.5 text-[13px] ${
            statusMessage.type === 'success'
              ? 'bg-status-success/10 border-status-success/30 text-status-success'
              : 'bg-status-danger/10 border-status-danger/30 text-status-danger'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Primary Section: JSON Data Backup & Migration */}
      <section className="bg-surface border border-line rounded-card p-6 shadow-card flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-control bg-brand-soft text-brand-deep flex items-center justify-center shrink-0">
              <Database className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-ink">数据备份与迁移（JSON）</h2>
              <p className="text-[12px] text-muted mt-0.5">
                所有数据均保存在当前浏览器 localStorage 中，建议定期导出 JSON 快照用于备份或迁移至新设备
              </p>
            </div>
          </div>
        </div>

        {/* Live Data Inventory */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-control bg-canvas border border-line">
            <div className="text-[11px] text-muted">工作模块</div>
            <div className="text-[14px] font-semibold text-ink mt-1 tabular-num">
              {tasksCount} 任务 · {projectsCount} 项目
            </div>
          </div>
          <div className="p-3.5 rounded-control bg-canvas border border-line">
            <div className="text-[11px] text-muted">学习模块</div>
            <div className="text-[14px] font-semibold text-ink mt-1 tabular-num">
              {studyLogsCount} 打卡 · {studyItemsCount} 书课
            </div>
          </div>
          <div className="p-3.5 rounded-control bg-canvas border border-line">
            <div className="text-[11px] text-muted">生活模块</div>
            <div className="text-[14px] font-semibold text-ink mt-1 tabular-num">
              {habitsCount} 习惯 · {journalsCount} 随笔
            </div>
          </div>
          <div className="p-3.5 rounded-control bg-canvas border border-line">
            <div className="text-[11px] text-muted">能力模块</div>
            <div className="text-[14px] font-semibold text-ink mt-1 tabular-num">
              {skillNodesCount} 技能节点
            </div>
          </div>
          <div className="p-3.5 rounded-control bg-canvas border border-line col-span-2 sm:col-span-1">
            <div className="text-[11px] text-muted">理财模块</div>
            <div className="text-[14px] font-semibold text-ink mt-1 tabular-num">
              {transactionsCount} 流水 · {assetsCount} 账户
            </div>
          </div>
        </div>

        {/* Export & Import Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Export Card */}
          <div className="p-5 rounded-card bg-canvas border border-line flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-[14px] font-semibold text-ink">导出数据（JSON）</h3>
              <p className="text-[12px] text-muted mt-1 leading-relaxed">
                将任务、学习记录、习惯与日记、能力评分、理财流水、预算与界面偏好完整打包为标准 JSON 文件下载到本地。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportDownload}
                className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
              >
                <Download className="w-4 h-4 stroke-[2]" />
                <span>导出数据（JSON）</span>
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="h-9 px-3.5 rounded-control bg-surface border border-line hover:bg-subtle text-[12px] font-medium text-ink inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制 JSON</span>
              </button>
            </div>
          </div>

          {/* Import Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFileObject(e.dataTransfer.files[0]);
            }}
            className={`p-5 rounded-card border transition-colors flex flex-col justify-between gap-4 ${
              dragActive
                ? 'bg-brand-soft/60 border-brand border-dashed'
                : 'bg-canvas border-line'
            }`}
          >
            <div>
              <h3 className="text-[14px] font-semibold text-ink">导入数据（JSON）</h3>
              <p className="text-[12px] text-muted mt-1 leading-relaxed">
                选择或拖拽之前导出的 <code className="text-ink">lifeos-backup-*.json</code> 文件，支持旧版本 Schema 自动兼容迁移。
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => handleFileObject(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-4 rounded-control bg-surface border border-line hover:border-brand hover:text-brand-deep text-[13px] font-medium text-ink inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 stroke-[2]" />
                <span>选择 JSON 文件导入</span>
              </button>
            </div>
          </div>
        </div>

        {/* Import Confirmation Preview Box */}
        {pendingImport && (
          <div className="p-4 rounded-card bg-brand-soft/50 border border-brand/30 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] font-semibold text-ink">
                待导入备份预览：{pendingImport.filename}
              </div>
              <span className="text-[11px] text-brand-deep tabular-num">
                Schema v{pendingImport.summary.schemaVersion} · 导出于{' '}
                {pendingImport.summary.exportedAt.slice(0, 19).replace('T', ' ')}
              </span>
            </div>
            <div className="text-[12px] text-muted leading-6 tabular-num">
              包含：{pendingImport.summary.tasksCount} 条任务、{pendingImport.summary.projectsCount}{' '}
              个项目、{pendingImport.summary.studyLogsCount} 条学习打卡、
              {pendingImport.summary.studyItemsCount} 项课程书单、
              {pendingImport.summary.habitsCount} 项习惯、{pendingImport.summary.journalsCount}{' '}
              篇日记、{pendingImport.summary.skillNodesCount} 项技能、
              {pendingImport.summary.transactionsCount} 条收支流水、
              {pendingImport.summary.assetsCount} 个资产账户。
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleConfirmImport}
                className="h-8 px-4 rounded-control bg-brand text-white text-[12px] font-medium hover:opacity-95"
              >
                确认导入并覆盖当前数据
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingImport(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="h-8 px-3.5 rounded-control bg-surface border border-line text-[12px] text-muted hover:text-ink"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* Reset Default Seed Data */}
        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-medium text-ink">恢复初始示例数据</div>
            <div className="text-[12px] text-muted">
              清空当前修改并重新写入 LifeOS 2.0 初始示例数据集
            </div>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="h-8 px-3.5 rounded-control border border-line text-[12px] font-medium text-status-danger hover:bg-status-danger/10 inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>恢复默认数据</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-status-danger font-medium">确认重置全部数据？</span>
              <button
                type="button"
                onClick={handleResetAll}
                className="h-8 px-3.5 rounded-control bg-status-danger text-white text-[12px] font-medium"
              >
                确认重置
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-8 px-3 rounded-control border border-line text-[12px] text-muted hover:text-ink"
              >
                取消
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Secondary Section: Appearance & Workspace Preferences */}
      <section className="bg-surface border border-line rounded-card p-6 shadow-card flex flex-col gap-5">
        <div>
          <h2 className="text-[16px] font-semibold text-ink">外观与控制台偏好</h2>
          <p className="text-[12px] text-muted mt-0.5">
            自由切换浅色纸质主题与深墨蓝灰夜间模式，管理总览模块可见状态
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-card border text-left flex items-center justify-between transition-all ${
              theme === 'light'
                ? 'border-brand bg-brand-soft/40 ring-2 ring-brand/20'
                : 'border-line bg-canvas hover:border-muted/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-control bg-surface border border-line flex items-center justify-center text-module-finance">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-ink">浅色模式 · 纸质白</div>
                <div className="text-[11px] text-muted mt-0.5">#F7F8FA 画布 · 高辨识日间阅读</div>
              </div>
            </div>
            {theme === 'light' && (
              <span className="text-[11px] font-semibold text-brand-deep">使用中</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-card border text-left flex items-center justify-between transition-all ${
              theme === 'dark'
                ? 'border-brand bg-brand-soft/40 ring-2 ring-brand/20'
                : 'border-line bg-canvas hover:border-muted/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-control bg-surface border border-line flex items-center justify-center text-brand">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-ink">深色模式 · 深墨蓝灰</div>
                <div className="text-[11px] text-muted mt-0.5">#0F1115 画布 · 夜间护眼专注</div>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="text-[11px] font-semibold text-brand-deep">使用中</span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <Eye className="w-4 h-4" />
            <span>
              总览页当前已隐藏 <strong className="text-ink">{hiddenModules.length}</strong> 个模块
            </span>
            {hiddenModules.length > 0 && (
              <button
                type="button"
                onClick={showAllModules}
                className="ml-1 text-brand-deep font-medium hover:underline"
              >
                全部恢复显示
              </button>
            )}
            <span className="text-line">|</span>
            <button
              type="button"
              onClick={() => {
                resetDashboardLayout();
                setStatusMessage({
                  type: 'success',
                  text: '已将总览页模块排序与显示状态恢复为默认布局。',
                });
              }}
              className="text-brand-deep font-medium hover:underline"
            >
              重置默认看板布局
            </button>
          </div>

          {onboardingDismissed && (
            <button
              type="button"
              onClick={() => {
                reopenOnboarding();
                setStatusMessage({
                  type: 'success',
                  text: '已重新开启总览页「LifeOS 2.0 新功能」引导气泡。',
                });
              }}
              className="text-[12px] font-medium text-brand-deep hover:underline inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>重新显示 V2.0 新功能引导</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
