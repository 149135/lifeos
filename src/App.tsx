import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AiReportPage } from './pages/AiReportPage';
import { ChangelogPage } from './pages/ChangelogPage';
import { FinancePage } from './pages/FinancePage';
import { GoalsPage } from './pages/GoalsPage';
import { HabitsPage } from './pages/HabitsPage';
import { JournalPage } from './pages/JournalPage';
import { LifePage } from './pages/LifePage';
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
    <HashRouter>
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
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </HashRouter>
  );
};

export default App;
