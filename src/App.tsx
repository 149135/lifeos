import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AiReportPage } from './pages/AiReportPage';
import { ChangelogPage } from './pages/ChangelogPage';
import { FinancePage } from './pages/FinancePage';
import { LifePage } from './pages/LifePage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { SkillPage } from './pages/SkillPage';
import { StudyPage } from './pages/StudyPage';
import { WorkPage } from './pages/WorkPage';

export interface AppProps {
  readonly className?: string;
}

export const App: React.FC<AppProps> = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppLayout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/life" element={<LifePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/study" element={<StudyPage />} />
          <Route path="/skill" element={<SkillPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/ai-report" element={<AiReportPage />} />
          <Route
            path="/journal"
            element={
              <ModulePlaceholderPage
                title="日记随笔"
                subtitle="按时间整理每日随笔、心情天气与关键复盘"
                badgeText="记录"
                dotColorClass="bg-module-life"
                quickTab="journal"
                summaryKey="life"
              />
            }
          />
          <Route
            path="/goals"
            element={
              <ModulePlaceholderPage
                title="目标计划 (OKR)"
                subtitle="年度目标与关键结果拆解、季度复盘与进度追踪"
                badgeText="记录"
                dotColorClass="bg-module-work"
                quickTab="task"
                summaryKey="work"
              />
            }
          />
          <Route
            path="/habits"
            element={
              <ModulePlaceholderPage
                title="习惯打卡"
                subtitle="每日微习惯养成、连续天数统计与热力图追踪"
                badgeText="记录"
                dotColorClass="bg-module-life"
                quickTab="journal"
                summaryKey="life"
              />
            }
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
};

export default App;
