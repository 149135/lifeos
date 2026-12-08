import React from 'react';
import { Link } from 'react-router-dom';
import { CURRENT_VERSION } from '../../config/changelog';
import { useUIStore } from '../../store';

export interface FooterProps {
  readonly version?: string;
}

export const Footer: React.FC<FooterProps> = ({ version = CURRENT_VERSION }) => {
  const lastSyncedAt = useUIStore((s) => s.lastSyncedAt);

  return (
    <footer className="mt-8 pt-5 pb-8 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-muted">
      <span className="tabular-num">
        LifeOS {version} · 数据最后同步于 {lastSyncedAt}
      </span>
      <Link
        to="/changelog"
        className="font-medium text-muted hover:text-brand-deep transition-colors"
      >
        查看更新日志
      </Link>
    </footer>
  );
};
