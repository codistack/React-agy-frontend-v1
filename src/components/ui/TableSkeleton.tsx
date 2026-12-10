import React from 'react';

interface TableSkeletonProps {
  rows?: number;
  label?: string;
}

/**
 * Row-shaped loading placeholder for table views.
 */
const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows = 5, label = 'Cargando datos…' }) => {
  return (
    <div role="status" aria-label={label} className="divide-y divide-slate-200 dark:divide-white/5">
      <div className="px-6 py-4 bg-slate-100 dark:bg-slate-950/20 flex items-center justify-between gap-4">
        <div className="h-3 w-28 rounded bg-slate-200 dark:bg-white/10 animate-pulse" />
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10 animate-pulse hidden sm:block" />
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10 animate-pulse" />
      </div>
      {Array.from({ length: rows }, (_, idx) => (
        <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-white/5 animate-pulse shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-white/10 animate-pulse" />
              <div className="h-2.5 w-20 rounded bg-slate-200/80 dark:bg-white/5 animate-pulse" />
            </div>
          </div>
          <div className="hidden sm:block h-3.5 w-44 rounded bg-slate-200 dark:bg-white/5 animate-pulse" />
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-white/5 animate-pulse" />
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-white/5 animate-pulse" />
          </div>
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default TableSkeleton;
