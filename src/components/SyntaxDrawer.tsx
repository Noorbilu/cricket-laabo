'use client';

import React from 'react';
import { X, Layers } from 'lucide-react';

interface SyntaxDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function SyntaxDrawer({ open, onClose }: SyntaxDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-workbench-panel border-l border-workbench-line h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-workbench-line flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-white">
            <Layers className="w-4 h-4 text-workbench-mint" />
            <span>CricketLang v2.0 Architecture</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-workbench-surface text-workbench-muted hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs leading-relaxed">
          <div className="p-4 rounded-xl bg-workbench-base border border-workbench-line space-y-2">
            <h4 className="font-bold text-workbench-mint uppercase tracking-wider text-[11px]">
              6-Stage Compiler Pipeline
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-workbench-muted">
              <li><strong className="text-white">Scanner:</strong> Single-pass lexing + Bengali digit support</li>
              <li><strong className="text-white">SyntaxParser:</strong> Top-Down Operator Precedence (Pratt Parser)</li>
              <li><strong className="text-white">SemanticChecker:</strong> Static scope &amp; arity verification</li>
              <li><strong className="text-white">TacGenerator:</strong> Linear Three-Address Code (TAC) IR</li>
              <li><strong className="text-white">Es6Emitter:</strong> Clean ECMAScript code generation</li>
              <li><strong className="text-white">CricketVM:</strong> Scoped VM with Cricket StdLib</li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-workbench-base border border-workbench-line space-y-2">
            <h4 className="font-bold text-workbench-amber uppercase tracking-wider text-[11px]">
              Built-in StdLib Functions
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-workbench-ink">
              <li><span className="text-workbench-sky">size(x)</span> — length of string or array</li>
              <li><span className="text-workbench-sky">append(arr, v)</span> — push item to array</li>
              <li><span className="text-workbench-sky">joinWith(arr, sep)</span> — join array elements</li>
              <li><span className="text-workbench-sky">upper(s) / lower(s)</span> — uppercase / lowercase</li>
              <li><span className="text-workbench-sky">toNumber(x)</span> — convert to number</li>
              <li><span className="text-workbench-sky">sqrt(x)</span> — square root</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
