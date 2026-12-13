'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface AstTreeViewProps {
  data: any;
  label?: string;
  depth?: number;
}

export default function AstTreeView({ data, label = 'Program', depth = 0 }: AstTreeViewProps) {
  const [expanded, setExpanded] = useState(depth < 2);

  if (data === null || data === undefined) {
    return (
      <div className="font-mono text-xs py-0.5 pl-4 text-workbench-muted">
        <span className="text-workbench-sky">{label}:</span> <span className="text-workbench-rose">null</span>
      </div>
    );
  }

  if (typeof data !== 'object') {
    return (
      <div className="font-mono text-xs py-0.5 pl-4">
        <span className="text-workbench-sky">{label}:</span>{' '}
        <span className="text-workbench-amber">
          {typeof data === 'string' ? `"${data}"` : String(data)}
        </span>
      </div>
    );
  }

  const isArr = Array.isArray(data);
  const entries = Object.entries(data);
  const nodeKind = !isArr && data.kind ? String(data.kind) : null;

  return (
    <div className="font-mono text-xs">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 py-0.5 px-1.5 rounded hover:bg-workbench-surface/70 text-left w-full"
      >
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-workbench-muted shrink-0" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-workbench-muted shrink-0" />
        )}
        <span className="text-workbench-muted">{label}</span>
        {nodeKind && (
          <span className="px-1.5 py-0.2 rounded bg-workbench-emerald/15 text-workbench-mint text-[10px] font-bold">
            {nodeKind}
          </span>
        )}
        {isArr && (
          <span className="text-[10px] text-workbench-amber">[{data.length}]</span>
        )}
      </button>

      {expanded && (
        <div className="pl-4 border-l border-workbench-line/60 ml-2.5">
          {entries.map(([k, v]) => {
            if (k === 'kind') return null;
            return <AstTreeView key={k} label={k} data={v} depth={depth + 1} />;
          })}
        </div>
      )}
    </div>
  );
}
