'use client';

import React from 'react';

export default function SiteFooter() {
  return (
    <footer className="border-t border-workbench-line bg-workbench-base py-8 px-4 lg:px-8 text-xs text-workbench-muted">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">CricketLang v2.0</span>
          <span>·</span>
          <span>CSE 3202 Compiler Design Sessional</span>
        </div>
        <div className="font-mono text-[11px] text-workbench-mint">
          Pratt Parser · Semantic Analysis · TAC IR · CricketVM
        </div>
      </div>
    </footer>
  );
}
