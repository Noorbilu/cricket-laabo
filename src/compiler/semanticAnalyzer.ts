/**
 * CricketLang Static Semantic Analyzer (Stage 3)
 * Validates lexical scopes, loop/return placement, and registers symbol metadata.
 */

import { SylhetNode } from './syntaxTree';

export interface SymbolRecord {
  name: string;
  category: 'variable' | 'function' | 'param' | 'builtin';
  scope: string;
  line: number;
  arity?: number;
}

export interface SemanticReport {
  symbols: SymbolRecord[];
  warnings: string[];
}

export const BUILTIN_FUNCTIONS: Record<string, number> = {
  size: 1,       // length of string or array
  upper: 1,      // uppercase string
  lower: 1,      // lowercase string
  joinWith: 2,   // join array with separator
  append: 2,     // push element to array
  toNumber: 1,   // parse number
  sqrt: 1,       // Math.sqrt
};

export class SemanticChecker {
  private scopes: Map<string, SymbolRecord>[] = [];
  private allSymbols: SymbolRecord[] = [];
  private warnings: string[] = [];
  private loopDepth = 0;
  private functionDepth = 0;

  analyze(root: SylhetNode): SemanticReport {
    this.scopes = [new Map()];
    this.allSymbols = [];
    this.warnings = [];
    this.loopDepth = 0;
    this.functionDepth = 0;

    // Register built-in CricketLang standard library functions
    for (const [name, arity] of Object.entries(BUILTIN_FUNCTIONS)) {
      this.registerSymbol({ name, category: 'builtin', scope: 'stdlib', line: 0, arity });
    }

    if (root.kind === 'SylhetModule') {
      // Pre-hoist top-level function declarations
      for (const stmt of root.statements) {
        if (stmt.kind === 'RoutineDecl') {
          this.registerSymbol({
            name: stmt.name,
            category: 'function',
            scope: 'global',
            line: stmt.line,
            arity: stmt.params.length,
          });
        }
      }
      for (const stmt of root.statements) {
        this.visit(stmt, 'global');
      }
    }

    return { symbols: this.allSymbols, warnings: this.warnings };
  }

  private registerSymbol(rec: SymbolRecord): void {
    const current = this.scopes[this.scopes.length - 1];
    current.set(rec.name, rec);
    if (rec.category !== 'builtin') {
      this.allSymbols.push(rec);
    }
  }

  private resolve(name: string): SymbolRecord | undefined {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const found = this.scopes[i].get(name);
      if (found) return found;
    }
    return undefined;
  }

  private pushScope(): void {
    this.scopes.push(new Map());
  }

  private popScope(): void {
    this.scopes.pop();
  }

  private visit(node: SylhetNode, scopeName: string): void {
    switch (node.kind) {
      case 'BindingStmt': {
        if (node.value) this.visit(node.value, scopeName);
        this.registerSymbol({
          name: node.name,
          category: 'variable',
          scope: scopeName,
          line: node.line,
        });
        break;
      }

      case 'RebindStmt': {
        this.visit(node.target, scopeName);
        this.visit(node.value, scopeName);
        break;
      }

      case 'OutputStmt': {
        this.visit(node.expr, scopeName);
        break;
      }

      case 'BranchStmt': {
        this.visit(node.condition, scopeName);
        this.pushScope();
        node.thenBranch.forEach((s) => this.visit(s, `${scopeName}>review`));
        this.popScope();
        if (node.elseBranch) {
          this.pushScope();
          node.elseBranch.forEach((s) => this.visit(s, `${scopeName}>otherwise`));
          this.popScope();
        }
        break;
      }

      case 'LoopStmt': {
        this.visit(node.condition, scopeName);
        this.loopDepth++;
        this.pushScope();
        node.body.forEach((s) => this.visit(s, `${scopeName}>over`));
        this.popScope();
        this.loopDepth--;
        break;
      }

      case 'RoutineDecl': {
        if (!this.resolve(node.name)) {
          this.registerSymbol({
            name: node.name,
            category: 'function',
            scope: scopeName,
            line: node.line,
            arity: node.params.length,
          });
        }
        this.functionDepth++;
        this.pushScope();
        for (const param of node.params) {
          this.registerSymbol({
            name: param,
            category: 'param',
            scope: `strategy:${node.name}`,
            line: node.line,
          });
        }
        node.body.forEach((s) => this.visit(s, `strategy:${node.name}`));
        this.popScope();
        this.functionDepth--;
        break;
      }

      case 'YieldStmt': {
        if (this.functionDepth === 0) {
          throw new Error(
            `[Semantic Error] Line ${node.line}: 'dew' can only be used inside a 'strategy' function!`
          );
        }
        if (node.value) this.visit(node.value, scopeName);
        break;
      }

      case 'HaltStmt': {
        if (this.loopDepth === 0) {
          throw new Error(
            `[Semantic Error] Line ${node.line}: 'out' can only be used inside an 'over' loop!`
          );
        }
        break;
      }

      case 'SkipStmt': {
        if (this.loopDepth === 0) {
          throw new Error(
            `[Semantic Error] Line ${node.line}: 'dot' can only be used inside an 'over' loop!`
          );
        }
        break;
      }

      case 'BlockStmt': {
        this.pushScope();
        node.statements.forEach((s) => this.visit(s, `${scopeName}>block`));
        this.popScope();
        break;
      }

      case 'ExprStmt':
        this.visit(node.expr, scopeName);
        break;

      case 'InfixExpr':
        this.visit(node.left, scopeName);
        this.visit(node.right, scopeName);
        break;

      case 'PrefixExpr':
        this.visit(node.right, scopeName);
        break;

      case 'InvokeExpr': {
        this.visit(node.callee, scopeName);
        node.args.forEach((a) => this.visit(a, scopeName));
        if (node.callee.kind === 'SymbolRef') {
          const sym = this.resolve(node.callee.name);
          if (sym && sym.arity !== undefined && sym.arity !== node.args.length) {
            this.warnings.push(
              `Line ${node.line}: '${node.callee.name}' expects ${sym.arity} arg(s), got ${node.args.length}.`
            );
          }
        }
        break;
      }

      case 'ListExpr':
        node.items.forEach((i) => this.visit(i, scopeName));
        break;

      case 'IndexExpr':
        this.visit(node.collection, scopeName);
        this.visit(node.index, scopeName);
        break;

      case 'SymbolRef': {
        if (!this.resolve(node.name)) {
          throw new Error(
            `[Semantic Error] Line ${node.line}: '${node.name}' is not defined! Declare it first: 'player ${node.name} = ...;'`
          );
        }
        break;
      }

      case 'ConstExpr':
      case 'SylhetModule':
        break;
    }
  }
}

export { SemanticChecker as CricketSemanticChecker };