'use client';

import React from 'react';
import { FileCode2, FolderOpen } from 'lucide-react';
import { SampleProgram } from '@/compiler/samples';

interface SampleSidebarProps {
  samples: SampleProgram[];
  activeId: string;
  onSelect: (sample: SampleProgram) => void;
}

export default function SampleSidebar({ samples, activeId, onSelect }: SampleSidebarProps) {
  return (
    <aside className="bg-workbench-panel border border-workbench-line rounded-2xl flex flex-col overflow-hidden h-full">
      <div className="px-4 py-3 border-b border-workbench-line flex items-center justify-between bg-workbench-surface/60">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-workbench-mint">
          <FolderOpen className="w-4 h-4" />
          <span>Workspace (.cric)</span>
        </div>
        <span className="text-[10px] font-mono text-workbench-muted">{samples.length} files</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1">
        {samples.map((sample) => {
          const isActive = sample.id === activeId;
          return (
            <button
              key={sample.id}
              onClick={() => onSelect(sample)}
              className={`w-full text-left p-2.5 rounded-xl border transition-all group ${isActive
                ? 'bg-workbench-emerald/15 border-workbench-emerald/50 text-white'
                : 'bg-transparent border-transparent hover:bg-workbench-surface/70 text-workbench-muted hover:text-workbench-ink'
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileCode2
                    className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-workbench-mint' : 'text-workbench-muted group-hover:text-workbench-mint'
                      }`}
                  />
                  <span className="font-mono text-xs font-semibold truncate">{sample.filename}</span>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono shrink-0 ${isActive
                    ? 'bg-workbench-emerald/25 text-workbench-mint'
                    : 'bg-workbench-surface text-workbench-muted'
                    }`}
                >
                  {sample.badge}
                </span>
              </div>
              <p className="text-[11px] font-bangla mt-1 pl-5 truncate opacity-80">{sample.title}</p>
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t border-workbench-line bg-workbench-base/50 text-[11px] text-workbench-muted space-y-1">
        <div className="font-semibold text-workbench-ink">Built-in StdLib:</div>
        <div className="font-mono text-[10px] text-workbench-sky leading-relaxed">
          size() · append() · joinWith() · upper() · lower() · toNumber() · sqrt()
        </div>
      </div>
    </aside>
  );
}
