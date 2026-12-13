'use client';

import React, { useState } from 'react';
import {
  Terminal,
  Binary,
  GitBranch,
  ScanSearch,
  Database,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { PipelineReport } from '@/compiler/pipeline';
import AstTreeView from './AstTreeView';

interface InspectorPanelProps {
  report: PipelineReport | null;
  onClearConsole: () => void;
}

type InspectorTab = 'output' | 'tac' | 'ast' | 'lexemes' | 'symbols' | 'js';

export default function InspectorPanel({ report, onClearConsole }: InspectorPanelProps) {
  const [tab, setTab] = useState<InspectorTab>('output');
  const [lexFilter, setLexFilter] = useState('');
  const [copiedJs, setCopiedJs] = useState(false);

  const tabs: { id: InspectorTab; label: string; icon: React.ReactNode; badge?: number | string }[] = [
    { id: 'output', label: 'Console', icon: <Terminal className="w-3.5 h-3.5" />, badge: report?.consoleLines.length },
    { id: 'tac', label: 'TAC IR', icon: <Binary className="w-3.5 h-3.5" />, badge: report?.tac.length },
    { id: 'ast', label: 'AST Tree', icon: <GitBranch className="w-3.5 h-3.5" />, badge: report?.astNodeCount },
    { id: 'lexemes', label: 'Lexemes', icon: <ScanSearch className="w-3.5 h-3.5" />, badge: report?.lexemes.length },
    { id: 'symbols', label: 'Symbols', icon: <Database className="w-3.5 h-3.5" />, badge: report?.symbols.length },
    { id: 'js', label: 'ES6 JS', icon: <Zap className="w-3.5 h-3.5" /> },
  ];

  const handleCopyJs = () => {
    if (!report?.jsOutput) return;
    navigator.clipboard.writeText(report.jsOutput);
    setCopiedJs(true);
    setTimeout(() => setCopiedJs(false), 1800);
  };

  return (
    <div className="bg-workbench-panel border border-workbench-line rounded-2xl flex flex-col overflow-hidden h-full">
      {/* 6-Stage Pipeline Trace Strip */}
      <div className="px-3 py-2 border-b border-workbench-line bg-workbench-surface/70 flex items-center gap-1.5 overflow-x-auto">
        {report?.stages.map((st, idx) => (
          <React.Fragment key={st.key}>
            <div
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono flex items-center gap-1.5 shrink-0 ${st.status === 'ok'
                ? 'bg-workbench-emerald/10 border-workbench-emerald/35 text-workbench-mint'
                : st.status === 'fail'
                  ? 'bg-workbench-rose/10 border-workbench-rose/40 text-workbench-rose'
                  : 'bg-workbench-base border-workbench-line text-workbench-muted'
                }`}
            >
              {st.status === 'ok' && <CheckCircle2 className="w-3 h-3" />}
              {st.status === 'fail' && <AlertTriangle className="w-3 h-3" />}
              <span className="font-semibold">{st.label}</span>
              <span className="opacity-70">{st.durationMs}ms</span>
            </div>
            {idx < (report?.stages.length ?? 0) - 1 && (
              <span className="text-workbench-muted/50 text-xs shrink-0">→</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Inspector Tabs */}
      <div className="px-2 pt-2 border-b border-workbench-line bg-workbench-panel flex items-center gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all shrink-0 ${active
                ? 'border-workbench-emerald text-workbench-mint bg-workbench-base/70'
                : 'border-transparent text-workbench-muted hover:text-workbench-ink'
                }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge !== undefined && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-workbench-surface text-workbench-muted">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 min-h-0 overflow-auto p-4 bg-workbench-base font-mono text-xs">
        {/* Error Banner */}
        {report?.error && (
          <div className="mb-4 p-4 rounded-xl bg-workbench-rose/10 border border-workbench-rose/40 text-workbench-rose space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>Failed at {report.error.stage} Stage</span>
            </div>
            <p className="text-xs leading-relaxed text-rose-200">{report.error.message}</p>
          </div>
        )}

        {/* 1. CONSOLE OUTPUT */}
        {tab === 'output' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] text-workbench-muted pb-2 border-b border-workbench-line/60">
              <span>CricketVM Standard Output ({report?.consoleLines.length ?? 0} lines)</span>
              <button
                onClick={onClearConsole}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>

            {report && report.consoleLines.length > 0 ? (
              <div className="space-y-1.5">
                {report.consoleLines.map((line, i) => (
                  <div key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-workbench-emerald select-none">›</span>
                    <span className="text-workbench-ink font-bangla text-sm">{line}</span>
                  </div>
                ))}
              </div>
            ) : !report?.error ? (
              <div className="text-workbench-muted py-8 text-center">
                No output emitted yet. Click Run Code to execute.
              </div>
            ) : null}
          </div>
        )}

        {/* 2. THREE-ADDRESS CODE (TAC IR) */}
        {tab === 'tac' && (
          <div className="space-y-2">
            <div className="text-[11px] text-workbench-muted pb-2 border-b border-workbench-line/60">
              Linear Three-Address Code (TAC) Intermediate Representation
            </div>
            {report?.tac.length ? (
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="text-workbench-muted border-b border-workbench-line">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">OP</th>
                    <th className="py-1.5 pr-2">ARG1</th>
                    <th className="py-1.5 pr-2">ARG2</th>
                    <th className="py-1.5 pr-2">RES</th>
                    <th className="py-1.5">IR Instruction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-workbench-line/40">
                  {report.tac.map((ins) => (
                    <tr key={ins.index} className="hover:bg-workbench-surface/40">
                      <td className="py-1.5 pr-2 text-workbench-muted">{ins.index}</td>
                      <td className="py-1.5 pr-2 text-workbench-amber font-semibold">{ins.op}</td>
                      <td className="py-1.5 pr-2 text-workbench-ink">{ins.arg1}</td>
                      <td className="py-1.5 pr-2 text-workbench-ink">{ins.arg2}</td>
                      <td className="py-1.5 pr-2 text-workbench-sky">{ins.result}</td>
                      <td className="py-1.5 text-workbench-mint">{ins.formatted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-workbench-muted py-8 text-center">TAC IR unavailable due to compile error.</div>
            )}
          </div>
        )}

        {/* 3. INTERACTIVE AST TREE */}
        {tab === 'ast' && (
          <div>
            {report?.ast ? (
              <AstTreeView data={report.ast} label="SylhetModule" />
            ) : (
              <div className="text-workbench-muted py-8 text-center">AST unavailable due to syntax error.</div>
            )}
          </div>
        )}

        {/* 4. LEXEMES */}
        {tab === 'lexemes' && (
          <div className="space-y-3">
            <input
              type="text"
              value={lexFilter}
              onChange={(e) => setLexFilter(e.target.value)}
              placeholder="Filter lexemes by kind or value..."
              className="w-full px-3 py-1.5 rounded-lg bg-workbench-panel border border-workbench-line text-xs text-workbench-ink focus:outline-none focus:border-workbench-emerald"
            />
            <div className="divide-y divide-workbench-line/40">
              {(report?.lexemes || [])
                .filter(
                  (lx) =>
                    !lexFilter ||
                    lx.kind.toLowerCase().includes(lexFilter.toLowerCase()) ||
                    lx.lexeme.toLowerCase().includes(lexFilter.toLowerCase())
                )
                .map((lx, idx) => (
                  <div key={idx} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-workbench-surface text-workbench-sky font-semibold">
                        {lx.kind}
                      </span>
                      <span className="text-workbench-ink">{lx.lexeme}</span>
                    </div>
                    <span className="text-workbench-muted">
                      L{lx.line}:C{lx.col}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 5. SYMBOLS & MEMORY */}
        {tab === 'symbols' && (
          <div className="space-y-5">
            <div>
              <div className="text-[11px] text-workbench-mint font-bold uppercase tracking-wider mb-2">
                Static Semantic Symbol Table
              </div>
              {report?.symbols.length ? (
                <div className="border border-workbench-line rounded-xl overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-workbench-surface text-workbench-muted">
                      <tr>
                        <th className="py-1.5 px-3">Symbol</th>
                        <th className="py-1.5 px-3">Category</th>
                        <th className="py-1.5 px-3">Scope</th>
                        <th className="py-1.5 px-3">Line</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-workbench-line/40">
                      {report.symbols.map((sym, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 px-3 text-workbench-ink font-semibold">{sym.name}</td>
                          <td className="py-1.5 px-3 text-workbench-amber">{sym.category}</td>
                          <td className="py-1.5 px-3 text-workbench-sky">{sym.scope}</td>
                          <td className="py-1.5 px-3 text-workbench-muted">{sym.line}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-workbench-muted text-xs">No user symbols registered.</div>
              )}
            </div>

            <div>
              <div className="text-[11px] text-workbench-amber font-bold uppercase tracking-wider mb-2">
                Runtime Global Scope Frame
              </div>
              {report?.runtimeVars.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {report.runtimeVars.map(([k, v]) => (
                    <div
                      key={k}
                      className="p-2.5 rounded-xl bg-workbench-panel border border-workbench-line flex items-center justify-between gap-2"
                    >
                      <span className="text-workbench-mint font-semibold">{k}</span>
                      <span className="text-workbench-ink truncate max-w-[180px]">
                        {typeof v === 'function' ? 'ƒ(strategy)' : JSON.stringify(v)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-workbench-muted text-xs">No runtime bindings yet.</div>
              )}
            </div>
          </div>
        )}

        {/* 6. ES6 JAVASCRIPT OUTPUT */}
        {tab === 'js' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-workbench-line/60">
              <span className="text-[11px] text-workbench-muted">Transpiled ES6 Output</span>
              <button
                onClick={handleCopyJs}
                className="px-2.5 py-1 rounded-lg bg-workbench-surface border border-workbench-line text-[11px] text-workbench-mint flex items-center gap-1 hover:bg-workbench-emerald/20"
              >
                {copiedJs ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedJs ? 'Copied' : 'Copy JS'}</span>
              </button>
            </div>
            <pre className="text-xs text-workbench-mint whitespace-pre-wrap leading-relaxed">
              {report?.jsOutput || '// No JavaScript generated.'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
