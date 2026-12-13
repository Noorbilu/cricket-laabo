/**
 * CricketLang Three-Address Code (TAC) Intermediate Representation Generator (Stage 4)
 * Lowers the AST into linear Three-Address Code instructions for compiler inspection.
 */

import { SylhetNode } from './syntaxTree';

export interface TacInstruction {
  index: number;
  op: string;
  arg1: string;
  arg2: string;
  result: string;
  formatted: string;
}

export class TacGenerator {
  private tempSeq = 0;
  private labelSeq = 0;
  private instructions: TacInstruction[] = [];
  private loopStack: { startLabel: string; endLabel: string }[] = [];

  generate(root: SylhetNode): TacInstruction[] {
    this.tempSeq = 0;
    this.labelSeq = 0;
    this.instructions = [];
    this.loopStack = [];

    if (root.kind === 'SylhetModule') {
      this.emit('BEGIN_PROG', '-', '-', '-', '# matchShuru');
      for (const stmt of root.statements) {
        this.genStmt(stmt);
      }
      this.emit('END_PROG', '-', '-', '-', '# matchShesh');
    }

    return this.instructions;
  }

  private newTemp(): string {
    return `t${this.tempSeq++}`;
  }

  private newLabel(): string {
    return `L${this.labelSeq++}`;
  }

  private emit(op: string, arg1: string, arg2: string, result: string, formatted: string): void {
    this.instructions.push({
      index: this.instructions.length,
      op,
      arg1,
      arg2,
      result,
      formatted,
    });
  }

  private genStmt(node: SylhetNode): void {
    switch (node.kind) {
      case 'BindingStmt': {
        const rhs = node.value ? this.genExpr(node.value) : 'null';
        this.emit('ASSIGN', rhs, '-', node.name, `${node.name} = ${rhs}`);
        break;
      }

      case 'RebindStmt': {
        const rhs = this.genExpr(node.value);
        if (node.target.kind === 'SymbolRef') {
          if (node.op === '=') {
            this.emit('ASSIGN', rhs, '-', node.target.name, `${node.target.name} = ${rhs}`);
          } else {
            const binOp = node.op === '+=' ? '+' : '-';
            const tmp = this.newTemp();
            this.emit(binOp, node.target.name, rhs, tmp, `${tmp} = ${node.target.name} ${binOp} ${rhs}`);
            this.emit('ASSIGN', tmp, '-', node.target.name, `${node.target.name} = ${tmp}`);
          }
        } else if (node.target.kind === 'IndexExpr') {
          const arr = this.genExpr(node.target.collection);
          const idx = this.genExpr(node.target.index);
          this.emit('ARR_SET', idx, rhs, arr, `${arr}[${idx}] = ${rhs}`);
        }
        break;
      }

      case 'OutputStmt': {
        const val = this.genExpr(node.expr);
        this.emit('PRINT', val, '-', '-', `PRINT ${val}`);
        break;
      }

      case 'BranchStmt': {
        const cond = this.genExpr(node.condition);
        const elseLbl = this.newLabel();
        const endLbl = this.newLabel();

        this.emit('IF_FALSE', cond, '-', elseLbl, `IF_FALSE ${cond} GOTO ${elseLbl}`);
        node.thenBranch.forEach((s) => this.genStmt(s));
        if (node.elseBranch) {
          this.emit('GOTO', '-', '-', endLbl, `GOTO ${endLbl}`);
          this.emit('LABEL', '-', '-', elseLbl, `${elseLbl}:`);
          node.elseBranch.forEach((s) => this.genStmt(s));
          this.emit('LABEL', '-', '-', endLbl, `${endLbl}:`);
        } else {
          this.emit('LABEL', '-', '-', elseLbl, `${elseLbl}:`);
        }
        break;
      }

      case 'LoopStmt': {
        const startLbl = this.newLabel();
        const endLbl = this.newLabel();
        this.loopStack.push({ startLabel: startLbl, endLabel: endLbl });

        this.emit('LABEL', '-', '-', startLbl, `${startLbl}:`);
        const cond = this.genExpr(node.condition);
        this.emit('IF_FALSE', cond, '-', endLbl, `IF_FALSE ${cond} GOTO ${endLbl}`);
        node.body.forEach((s) => this.genStmt(s));
        this.emit('GOTO', '-', '-', startLbl, `GOTO ${startLbl}`);
        this.emit('LABEL', '-', '-', endLbl, `${endLbl}:`);

        this.loopStack.pop();
        break;
      }

      case 'RoutineDecl': {
        this.emit('FUNC_BEGIN', node.name, String(node.params.length), '-', `FUNC ${node.name}(${node.params.join(', ')}):`);
        node.body.forEach((s) => this.genStmt(s));
        this.emit('FUNC_END', node.name, '-', '-', `END_FUNC ${node.name}`);
        break;
      }

      case 'YieldStmt': {
        const val = node.value ? this.genExpr(node.value) : 'null';
        this.emit('RETURN', val, '-', '-', `RETURN ${val}`);
        break;
      }

      case 'HaltStmt': {
        const top = this.loopStack[this.loopStack.length - 1];
        const target = top ? top.endLabel : 'END_LOOP';
        this.emit('GOTO', '-', '-', target, `GOTO ${target}  # out`);
        break;
      }

      case 'SkipStmt': {
        const top = this.loopStack[this.loopStack.length - 1];
        const target = top ? top.startLabel : 'START_LOOP';
        this.emit('GOTO', '-', '-', target, `GOTO ${target}  # dot`);
        break;
      }

      case 'BlockStmt':
        node.statements.forEach((s) => this.genStmt(s));
        break;

      case 'ExprStmt':
        this.genExpr(node.expr);
        break;
    }
  }

  private genExpr(node: SylhetNode): string {
    switch (node.kind) {
      case 'ConstExpr':
        return typeof node.value === 'string' ? JSON.stringify(node.value) : String(node.value);

      case 'SymbolRef':
        return node.name;

      case 'PrefixExpr': {
        const operand = this.genExpr(node.right);
        const tmp = this.newTemp();
        this.emit(node.op, operand, '-', tmp, `${tmp} = ${node.op}${operand}`);
        return tmp;
      }

      case 'InfixExpr': {
        const left = this.genExpr(node.left);
        const right = this.genExpr(node.right);
        const tmp = this.newTemp();
        this.emit(node.op, left, right, tmp, `${tmp} = ${left} ${node.op} ${right}`);
        return tmp;
      }

      case 'ListExpr': {
        const items = node.items.map((i) => this.genExpr(i));
        const tmp = this.newTemp();
        this.emit('ARR_NEW', String(items.length), '-', tmp, `${tmp} = [${items.join(', ')}]`);
        return tmp;
      }

      case 'IndexExpr': {
        const arr = this.genExpr(node.collection);
        const idx = this.genExpr(node.index);
        const tmp = this.newTemp();
        this.emit('ARR_GET', arr, idx, tmp, `${tmp} = ${arr}[${idx}]`);
        return tmp;
      }

      case 'InvokeExpr': {
        const fnName = node.callee.kind === 'SymbolRef' ? node.callee.name : this.genExpr(node.callee);
        const argRefs = node.args.map((a) => this.genExpr(a));
        argRefs.forEach((a) => this.emit('PARAM', a, '-', '-', `PARAM ${a}`));
        const tmp = this.newTemp();
        this.emit('CALL', fnName, String(argRefs.length), tmp, `${tmp} = CALL ${fnName}, ${argRefs.length}`);
        return tmp;
      }

      default:
        return '_';
    }
  }
}
