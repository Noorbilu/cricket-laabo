/**
 * CricketLang 6-Stage Compiler Pipeline Orchestrator
 * Scanner -> Pratt Parser -> Semantic Checker -> TAC IR Generator -> ES6 Emitter -> CricketVM
 */

import { SylhetScanner, Lexeme, LexemeKind } from './scanner';
import { SyntaxParser, SylhetNode } from './syntaxTree';
import { SemanticChecker, SymbolRecord } from './semanticAnalyzer';
import { TacGenerator, TacInstruction } from './irGenerator';
import { Es6Emitter } from './jsEmitter';
import { CricketVM } from './vmExecutor';

export type StageKey = 'SCAN' | 'PARSE' | 'SEMANTIC' | 'TAC_IR' | 'EMIT_JS' | 'EXECUTE';

export interface StageTrace {
  key: StageKey;
  label: string;
  status: 'idle' | 'ok' | 'fail';
  durationMs: number;
}

export interface PipelineReport {
  lexemes: Lexeme[];
  commentCount: number;
  lineCount: number;
  ast: SylhetNode | null;
  astNodeCount: number;
  symbols: SymbolRecord[];
  warnings: string[];
  tac: TacInstruction[];
  jsOutput: string;
  consoleLines: string[];
  runtimeVars: [string, any][];
  stages: StageTrace[];
  totalTimeMs: number;
  error: { stage: StageKey; message: string } | null;
}

function measureNodeCount(node: any): number {
  if (!node || typeof node !== 'object') return 0;
  let total = Array.isArray(node) ? 0 : 1;
  for (const val of Object.values(node)) {
    if (Array.isArray(val)) {
      for (const item of val) total += measureNodeCount(item);
    } else if (val && typeof val === 'object') {
      total += measureNodeCount(val);
    }
  }
  return total;
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function compileAndRunSylheti(source: string): PipelineReport {
  const startTotal = nowMs();
  const stages: StageTrace[] = [
    { key: 'SCAN', label: 'Scanner', status: 'idle', durationMs: 0 },
    { key: 'PARSE', label: 'Pratt AST', status: 'idle', durationMs: 0 },
    { key: 'SEMANTIC', label: 'Semantic', status: 'idle', durationMs: 0 },
    { key: 'TAC_IR', label: 'TAC IR', status: 'idle', durationMs: 0 },
    { key: 'EMIT_JS', label: 'ES6 Emit', status: 'idle', durationMs: 0 },
    { key: 'EXECUTE', label: 'CricketVM', status: 'idle', durationMs: 0 }, ,
  ];

  const report: PipelineReport = {
    lexemes: [],
    commentCount: 0,
    lineCount: source.split('\n').length,
    ast: null,
    astNodeCount: 0,
    symbols: [],
    warnings: [],
    tac: [],
    jsOutput: '',
    consoleLines: [],
    runtimeVars: [],
    stages,
    totalTimeMs: 0,
    error: null,
  };

  let activeStage: StageKey = 'SCAN';

  const runStage = <T>(key: StageKey, fn: () => T): T => {
    activeStage = key;
    const trace = stages.find((s) => s.key === key)!;
    const t0 = nowMs();
    try {
      const out = fn();
      trace.status = 'ok';
      trace.durationMs = Math.round((nowMs() - t0) * 100) / 100;
      return out;
    } catch (err) {
      trace.status = 'fail';
      trace.durationMs = Math.round((nowMs() - t0) * 100) / 100;
      throw err;
    }
  };

  try {
    // 1. Lexical Scanner
    const scanOut = runStage('SCAN', () => new SylhetScanner(source).scanAll());
    report.lexemes = scanOut.lexemes;
    report.commentCount = scanOut.commentCount;
    report.lineCount = scanOut.lineCount;

    // 2. Pratt Parser
    const ast = runStage('PARSE', () => new SyntaxParser(scanOut.lexemes).parseModule());
    report.ast = ast;
    report.astNodeCount = measureNodeCount(ast);

    // 3. Semantic Analyzer
    const sem = runStage('SEMANTIC', () => new SemanticChecker().analyze(ast));
    report.symbols = sem.symbols;
    report.warnings = sem.warnings;

    // 4. Three-Address Code (TAC) IR Generator
    report.tac = runStage('TAC_IR', () => new TacGenerator().generate(ast));

    // 5. ES6 JavaScript Emitter
    report.jsOutput = runStage('EMIT_JS', () => new Es6Emitter(2).emitModule(ast));

    // 6. CricketVM Execution
    runStage('EXECUTE', () => {
      const vm = new CricketVM((line) => report.consoleLines.push(line));
      vm.run(ast);
      const stdNames = new Set(['size', 'upper', 'lower', 'joinWith', 'append', 'toNumber', 'sqrt']);
      report.runtimeVars = Array.from(vm.rootFrame.slots.entries()).filter(([k]) => !stdNames.has(k));
    });
  } catch (err: any) {
    report.error = {
      stage: activeStage,
      message: err?.message || String(err),
    };
  } finally {
    report.totalTimeMs = Math.round((nowMs() - startTotal) * 100) / 100;
  }

  return report;
}

export { LexemeKind, type Lexeme, type SylhetNode, type SymbolRecord, type TacInstruction };
