'use client';

import React from 'react';
import { Terminal, BookOpen, Play, Cpu } from 'lucide-react';

interface TopHeaderProps {
  onRun: () => void;
  onOpenGuide: () => void;
  lastRunMs?: number;
  hasError: boolean;
}

export default function TopHeader({ onRun, onOpenGuide, lastRunMs, hasError }: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-workbench-line bg-workbench-base/90 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-workbench-emerald to-workbench-sky flex items-center justify-center shadow-lg shadow-workbench-emerald/20">
            <Cpu className="w-5 h-5 text-workbench-base" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-white">CricketLang</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-workbench-surface border border-workbench-line text-workbench-mint">
                v2.0 TAC
              </span>
            </div>
            <p className="text-[11px] text-workbench-muted hidden sm:block">
              Pratt Parser · Semantic Checker · TAC IR · CricketVM
            </p>
          </div>
        </a>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-workbench-muted">
          <a href="#workbench" className="hover:text-workbench-mint transition-colors flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5" />
            <span>IDE Workbench</span>
          </a>
          <a href="#docs" className="hover:text-workbench-mint transition-colors flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Docs &amp; Examples</span>
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {lastRunMs !== undefined && (
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border ${hasError
                ? 'bg-workbench-rose/10 border-workbench-rose/40 text-workbench-rose'
                : 'bg-workbench-emerald/10 border-workbench-emerald/30 text-workbench-mint'
                }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${hasError ? 'bg-workbench-rose' : 'bg-workbench-emerald'}`} />
              {hasError ? 'Compile Error' : `OK · ${lastRunMs} ms`}
            </span>
          )}

          <button
            onClick={onOpenGuide}
            className="px-3 py-2 rounded-xl border border-workbench-line bg-workbench-panel hover:bg-workbench-surface text-xs font-semibold text-workbench-ink flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-workbench-amber" />
            <span className="hidden sm:inline">Syntax Guide</span>
          </button>

          <button
            onClick={onRun}
            className="px-4 py-2 rounded-xl bg-workbench-emerald hover:bg-workbench-mint text-workbench-base font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-workbench-emerald/25 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run Code</span>
          </button>
        </div>
      </div>
    </header>
  );
}
