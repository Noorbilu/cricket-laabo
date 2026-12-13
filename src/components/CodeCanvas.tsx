'use client';

import React from 'react';
import { Play, RotateCcw, Copy, Check } from 'lucide-react';

interface CodeCanvasProps {
  filename: string;
  code: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onReset: () => void;
}

const QUICK_TOKENS = [
  { label: 'player', insert: 'player x = 10;' },
  { label: 'scoreboard', insert: 'scoreboard "Hello";' },
  { label: 'review-otherwise', insert: 'review (x > 5) {\n  scoreboard x;\n} otherwise {\n  scoreboard 0;\n}' },
  { label: 'over', insert: 'over (i < 5) {\n  scoreboard i;\n  i += 1;\n}' },
  { label: 'strategy', insert: 'strategy jog(a, b) {\n  deliver a + b;\n}' },
];

export default function CodeCanvas({ filename, code, onChange, onRun, onReset }: CodeCanvasProps) {
  const [copied, setCopied] = React.useState(false);
  const lines = code.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleInsertSnippet = (snippet: string) => {
    onChange(code + (code.endsWith('\n') ? '' : '\n') + snippet);
  };

  return (
    <div className="bg-workbench-panel border border-workbench-line rounded-2xl flex flex-col overflow-hidden h-full">
      {/* Editor Tab Header */}
      <div className="px-4 py-2.5 border-b border-workbench-line bg-workbench-surface/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-workbench-base border border-workbench-line font-mono text-xs text-workbench-mint font-semibold">
            {filename}
          </span>
          <span className="text-[11px] font-mono text-workbench-muted hidden sm:inline">
            {lines.length} lines · {code.length} chars
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            className="px-2.5 py-1.5 rounded-lg bg-workbench-base hover:bg-workbench-surface border border-workbench-line text-[11px] font-semibold text-workbench-muted hover:text-white flex items-center gap-1 transition-colors"
            title="Copy source code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-workbench-mint" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={onReset}
            className="px-2.5 py-1.5 rounded-lg bg-workbench-base hover:bg-workbench-surface border border-workbench-line text-[11px] font-semibold text-workbench-muted hover:text-white flex items-center gap-1 transition-colors"
            title="Reset sample"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={onRun}
            className="px-3 py-1.5 rounded-lg bg-workbench-emerald hover:bg-workbench-mint text-workbench-base font-extrabold text-xs flex items-center gap-1 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run</span>
          </button>
        </div>
      </div>

      {/* Quick Insert Strip */}
      <div className="px-3 py-1.5 border-b border-workbench-line/60 bg-workbench-base/40 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[10px] font-mono text-workbench-muted uppercase shrink-0 mr-1">Insert:</span>
        {QUICK_TOKENS.map((t) => (
          <button
            key={t.label}
            onClick={() => handleInsertSnippet(t.insert)}
            className="px-2 py-0.5 rounded bg-workbench-surface hover:bg-workbench-emerald/20 border border-workbench-line text-[11px] font-mono text-workbench-mint shrink-0 transition-colors"
          >
            +{t.label}
          </button>
        ))}
      </div>

      {/* Line-numbered Code Area */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-workbench-base ide-dot-grid">
        <div className="flex min-h-full items-stretch">
          <div
            aria-hidden="true"
            className="py-4 px-3 text-right font-mono text-xs leading-6 text-workbench-muted/50 select-none border-r border-workbench-line/60 bg-workbench-panel/40 shrink-0"
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => onChange(e.target.value)}
            rows={Math.max(lines.length, 24)}
            spellCheck={false}
            className="flex-1 w-full p-4 bg-transparent text-workbench-ink font-mono text-xs leading-6 resize-none focus:outline-none overflow-x-auto overflow-y-hidden whitespace-pre"
            placeholder="matchShuru&#10;  scoreboard &quot;Hello Cricket!&quot;;&#10;matchShesh"
          />
        </div>
      </div>
    </div>
  );
}
