/**
 * CricketLang Virtual Machine & Scope Frame Executor (Stage 6)
 * Executes the AST directly with lexical scope frames, call-stack depth guards,
 * loop iteration guards, and built-in Sylheti standard library functions.
 */

import { SylhetNode } from './syntaxTree';

class YieldControl {
  constructor(public readonly value: any) { }
}
class HaltControl { }
class SkipControl { }

export class ScopeFrame {
  readonly slots = new Map<string, any>();

  constructor(readonly parent: ScopeFrame | null = null) { }

  declare(name: string, value: any): any {
    this.slots.set(name, value);
    return value;
  }

  read(name: string): any {
    if (this.slots.has(name)) return this.slots.get(name);
    if (this.parent) return this.parent.read(name);
    throw new Error(`[VM Runtime Error] '${name}' khuje paowa jay nai baaji!`);
  }

  write(name: string, value: any): any {
    if (this.slots.has(name)) {
      this.slots.set(name, value);
      return value;
    }
    if (this.parent) return this.parent.write(name, value);
    throw new Error(`[VM Runtime Error] '${name}' age declare koro nai baaji!`);
  }
}

export class CricketVM {
  readonly rootFrame = new ScopeFrame();
  private readonly sink: (line: string) => void;
  private callDepth = 0;
  private readonly maxCallDepth = 250;
  private readonly maxLoopTicks = 100_000;

  constructor(outputSink: (line: string) => void = console.log) {
    this.sink = outputSink;
    this.installStdLib();
  }

  private installStdLib(): void {
    this.rootFrame.declare('size', (x: any) => {
      if (typeof x === 'string' || Array.isArray(x)) return x.length;
      throw new Error("[StdLib Error] 'size()' shudhu string ba list-e kaj kore.");
    });
    this.rootFrame.declare('upper', (x: any) => String(x).toUpperCase());
    this.rootFrame.declare('lower', (x: any) => String(x).toLowerCase());
    this.rootFrame.declare('joinWith', (arr: any, sep = ', ') => {
      if (!Array.isArray(arr)) throw new Error("[StdLib Error] 'joinWith()' er prothom argument list howa lagbo.");
      return arr.join(String(sep));
    });
    this.rootFrame.declare('append', (arr: any, val: any) => {
      if (!Array.isArray(arr)) throw new Error("[StdLib Error] 'append()' er prothom argument list howa lagbo.");
      arr.push(val);
      return arr.length;
    });
    this.rootFrame.declare('toNumber', (x: any) => {
      const n = Number(x);
      if (Number.isNaN(n)) throw new Error(`[StdLib Error] '${x}' ke toNumber-y rupantor kora jay nai.`);
      return n;
    });
    this.rootFrame.declare('sqrt', (x: any) => Math.sqrt(Number(x)));
  }

  run(root: SylhetNode): void {
    if (root.kind !== 'SylhetModule') return;
    for (const stmt of root.statements) {
      this.execStmt(stmt, this.rootFrame);
    }
  }

  private execBlock(stmts: SylhetNode[], frame: ScopeFrame): void {
    for (const s of stmts) {
      this.execStmt(s, frame);
    }
  }

  private execStmt(node: SylhetNode, frame: ScopeFrame): any {
    switch (node.kind) {
      case 'BindingStmt': {
        const val = node.value ? this.evalExpr(node.value, frame) : null;
        return frame.declare(node.name, val);
      }

      case 'RebindStmt': {
        const rhs = this.evalExpr(node.value, frame);
        if (node.target.kind === 'SymbolRef') {
          if (node.op === '=') return frame.write(node.target.name, rhs);
          const prev = frame.read(node.target.name);
          const next = node.op === '+=' ? prev + rhs : prev - rhs;
          return frame.write(node.target.name, next);
        }
        if (node.target.kind === 'IndexExpr') {
          const arr = this.evalExpr(node.target.collection, frame);
          const idx = this.evalExpr(node.target.index, frame);
          if (!Array.isArray(arr)) throw new Error('[VM Runtime Error] Index assign shudhu array-te hoy.');
          arr[idx] = rhs;
          return rhs;
        }
        return null;
      }

      case 'OutputStmt': {
        const val = this.evalExpr(node.expr, frame);
        this.sink(this.stringify(val));
        return val;
      }

      case 'BranchStmt': {
        if (this.isTruthy(this.evalExpr(node.condition, frame))) {
          this.execBlock(node.thenBranch, new ScopeFrame(frame));
        } else if (node.elseBranch) {
          this.execBlock(node.elseBranch, new ScopeFrame(frame));
        }
        return null;
      }

      case 'LoopStmt': {
        let ticks = 0;
        while (this.isTruthy(this.evalExpr(node.condition, frame))) {
          if (++ticks > this.maxLoopTicks) {
            throw new Error('[VM Runtime Error] Baaji, infinite loop lagse! 100,000 bar cholar por thami gese.');
          }
          try {
            this.execBlock(node.body, new ScopeFrame(frame));
          } catch (ctrl) {
            if (ctrl instanceof HaltControl) break;
            if (ctrl instanceof SkipControl) continue;
            throw ctrl;
          }
        }
        return null;
      }

      case 'RoutineDecl': {
        const callable = (...args: any[]) => {
          if (++this.callDepth > this.maxCallDepth) {
            throw new Error('[VM Runtime Error] Recursion depth limit exceed korche!');
          }
          const fnFrame = new ScopeFrame(frame);
          node.params.forEach((p, idx) => {
            fnFrame.declare(p, args[idx] !== undefined ? args[idx] : null);
          });
          try {
            this.execBlock(node.body, fnFrame);
          } catch (ctrl) {
            if (ctrl instanceof YieldControl) {
              this.callDepth--;
              return ctrl.value;
            }
            this.callDepth--;
            throw ctrl;
          }
          this.callDepth--;
          return null;
        };
        return frame.declare(node.name, callable);
      }

      case 'YieldStmt':
        throw new YieldControl(node.value ? this.evalExpr(node.value, frame) : null);

      case 'HaltStmt':
        throw new HaltControl();

      case 'SkipStmt':
        throw new SkipControl();

      case 'BlockStmt':
        this.execBlock(node.statements, new ScopeFrame(frame));
        return null;

      case 'ExprStmt':
        return this.evalExpr(node.expr, frame);

      default:
        return null;
    }
  }

  private evalExpr(node: SylhetNode, frame: ScopeFrame): any {
    switch (node.kind) {
      case 'ConstExpr':
        return node.value;

      case 'SymbolRef':
        return frame.read(node.name);

      case 'ListExpr':
        return node.items.map((item) => this.evalExpr(item, frame));

      case 'IndexExpr': {
        const list = this.evalExpr(node.collection, frame);
        const idx = this.evalExpr(node.index, frame);
        if (list == null) throw new Error('[VM Runtime Error] noball (null) theke index pora jay na.');
        return list[idx];
      }

      case 'InvokeExpr': {
        const fn = this.evalExpr(node.callee, frame);
        if (typeof fn !== 'function') {
          throw new Error('[VM Runtime Error] Eita kono callable strategy (function) na!');
        }
        const args = node.args.map((a) => this.evalExpr(a, frame));
        return fn(...args);
      }

      case 'PrefixExpr': {
        const val = this.evalExpr(node.right, frame);
        if (node.op === '!') return !this.isTruthy(val);
        if (node.op === '-') return -val;
        if (node.op === '+') return +val;
        return val;
      }

      case 'InfixExpr': {
        if (node.op === '&&') {
          const l = this.evalExpr(node.left, frame);
          return this.isTruthy(l) ? this.evalExpr(node.right, frame) : l;
        }
        if (node.op === '||') {
          const l = this.evalExpr(node.left, frame);
          return this.isTruthy(l) ? l : this.evalExpr(node.right, frame);
        }
        const left = this.evalExpr(node.left, frame);
        const right = this.evalExpr(node.right, frame);

        switch (node.op) {
          case '+': return left + right;
          case '-': return left - right;
          case '*': return left * right;
          case '/':
            if (right === 0) throw new Error('[Math Error] Baaji, zero (0) diya bhaag kora jaito na!');
            return left / right;
          case '%': return left % right;
          case '==': return left === right;
          case '!=': return left !== right;
          case '<': return left < right;
          case '<=': return left <= right;
          case '>': return left > right;
          case '>=': return left >= right;
          default:
            throw new Error(`[VM Runtime Error] Unknown operator: ${node.op}`);
        }
      }

      default:
        return null;
    }
  }

  private isTruthy(v: any): boolean {
    return v !== null && v !== undefined && v !== false && v !== 0 && v !== '';
  }

  private stringify(v: any): string {
    if (v === null) return 'noball';
    if (v === true) return 'six';
    if (v === false) return 'wicket';
    if (Array.isArray(v)) return `[${v.map((x) => this.stringify(x)).join(', ')}]`;
    return String(v);
  }
}
