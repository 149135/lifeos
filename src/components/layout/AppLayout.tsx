import React from 'react';
import { useThemeSync } from '../../hooks/useThemeSync';
import { QuickRecordModal } from '../modals/QuickRecordModal';
import { SearchModal } from '../modals/SearchModal';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export interface AppLayoutProps {
  readonly children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  useThemeSync();

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <TopBar />

      <div className="flex flex-1 pt-topbar">
        <Sidebar />

        <main className="flex-1 min-w-0 bg-canvas">
          <div className="max-w-[1440px] mx-auto px-6 py-6 flex flex-col min-h-[calc(100vh-4rem)] justify-between">
            <div>{children}</div>
            <Footer />
          </div>
        </main>
      </div>

      <QuickRecordModal />
      <SearchModal />
    </div>
  );
};
