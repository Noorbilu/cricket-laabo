/**
 * CricketLang Pratt Parser & Custom AST Schema (Stage 2)
 * Uses Top-Down Operator Precedence (Pratt Parsing) instead of nested grammar chains.
 */

import { Lexeme, LexemeKind } from './scanner';

export type SylhetNode =
  | { kind: 'SylhetModule'; statements: SylhetNode[] }
  | { kind: 'BindingStmt'; name: string; value: SylhetNode | null; line: number }
  | { kind: 'RebindStmt'; target: SylhetNode; op: '=' | '+=' | '-='; value: SylhetNode; line: number }
  | { kind: 'OutputStmt'; expr: SylhetNode; line: number }
  | { kind: 'BranchStmt'; condition: SylhetNode; thenBranch: SylhetNode[]; elseBranch: SylhetNode[] | null; line: number }
  | { kind: 'LoopStmt'; condition: SylhetNode; body: SylhetNode[]; line: number }
  | { kind: 'RoutineDecl'; name: string; params: string[]; body: SylhetNode[]; line: number }
  | { kind: 'YieldStmt'; value: SylhetNode | null; line: number }
  | { kind: 'HaltStmt'; line: number }
  | { kind: 'SkipStmt'; line: number }
  | { kind: 'BlockStmt'; statements: SylhetNode[]; line: number }
  | { kind: 'ExprStmt'; expr: SylhetNode; line: number }
  | { kind: 'InfixExpr'; op: string; left: SylhetNode; right: SylhetNode }
  | { kind: 'PrefixExpr'; op: string; right: SylhetNode }
  | { kind: 'InvokeExpr'; callee: SylhetNode; args: SylhetNode[]; line: number }
  | { kind: 'ListExpr'; items: SylhetNode[] }
  | { kind: 'IndexExpr'; collection: SylhetNode; index: SylhetNode }
  | { kind: 'SymbolRef'; name: string; line: number }
  | { kind: 'ConstExpr'; value: string | number | boolean | null };

const INFIX_BINDING_POWER: Partial<Record<LexemeKind, number>> = {
  [LexemeKind.OP_OR]: 10,
  [LexemeKind.OP_AND]: 20,
  [LexemeKind.OP_EQ]: 30,
  [LexemeKind.OP_NEQ]: 30,
  [LexemeKind.OP_LT]: 40,
  [LexemeKind.OP_LTE]: 40,
  [LexemeKind.OP_GT]: 40,
  [LexemeKind.OP_GTE]: 40,
  [LexemeKind.OP_PLUS]: 50,
  [LexemeKind.OP_MINUS]: 50,
  [LexemeKind.OP_MUL]: 60,
  [LexemeKind.OP_DIV]: 60,
  [LexemeKind.OP_MOD]: 60,
  [LexemeKind.SYM_LPAREN]: 80,
  [LexemeKind.SYM_LBRACK]: 80,
};

export class SyntaxParser {
  private readonly lexemes: Lexeme[];
  private pos = 0;

  constructor(lexemes: Lexeme[]) {
    this.lexemes = lexemes;
  }

  parseModule(): SylhetNode {
    this.expect(LexemeKind.KW_START, "Baaji, program to 'matchShuru' diya shuru kora lagbo!");

    const statements: SylhetNode[] = [];
    while (!this.at(LexemeKind.KW_END) && !this.atEnd()) {
      statements.push(this.parseStatement());
    }

    this.expect(LexemeKind.KW_END, "Program sheshe 'matchShesh' dite bhulba na baaji!");
    return { kind: 'SylhetModule', statements };
  }

  private current(offset = 0): Lexeme {
    return this.lexemes[this.pos + offset] ?? this.lexemes[this.lexemes.length - 1];
  }

  private at(kind: LexemeKind): boolean {
    return this.current().kind === kind;
  }

  private atEnd(): boolean {
    return this.current().kind === LexemeKind.END_OF_INPUT;
  }

  private bump(): Lexeme {
    const tok = this.current();
    if (!this.atEnd()) this.pos++;
    return tok;
  }

  private takeIf(...kinds: LexemeKind[]): Lexeme | null {
    for (const k of kinds) {
      if (this.at(k)) return this.bump();
    }
    return null;
  }

  private expect(kind: LexemeKind, message: string): Lexeme {
    if (this.at(kind)) return this.bump();
    const t = this.current();
    throw new Error(`[Parser Error] ${message} (Paichi '${t.lexeme}' @ Line ${t.line}, Col ${t.col})`);
  }

  private expectSemicolonOrNewline(message: string): void {
    if (this.takeIf(LexemeKind.SYM_SEMI)) return;
    const prev = this.lexemes[this.pos - 1];
    const curr = this.current();
    if (
      curr.kind === LexemeKind.KW_END ||
      curr.kind === LexemeKind.SYM_RBRACE ||
      curr.kind === LexemeKind.END_OF_INPUT ||
      (prev && curr.line > prev.line)
    ) {
      return;
    }
    throw new Error(`[Parser Error] ${message} (Paichi '${curr.lexeme}' @ Line ${curr.line}, Col ${curr.col})`);
  }

  private parseStatement(): SylhetNode {
    const tok = this.current();

    if (this.takeIf(LexemeKind.KW_LET)) return this.parseBinding(tok.line);
    if (this.takeIf(LexemeKind.KW_FN)) return this.parseRoutine(tok.line);
    if (this.takeIf(LexemeKind.KW_RETURN)) return this.parseYield(tok.line);
    if (this.takeIf(LexemeKind.KW_BREAK)) {
      this.expectSemicolonOrNewline("'out' er por semicolon (;) lagbo.");
      return { kind: 'HaltStmt', line: tok.line };
    }
    if (this.takeIf(LexemeKind.KW_CONTINUE)) {
      this.expectSemicolonOrNewline("'dot' er por semicolon (;) lagbo.");
      return { kind: 'SkipStmt', line: tok.line };
    }
    if (this.takeIf(LexemeKind.KW_PRINT)) {
      const expr = this.parseExpression(0);
      this.expectSemicolonOrNewline("'scoreboard' statement sheshe semicolon (;) lagbo.");
      return { kind: 'OutputStmt', expr, line: tok.line };
    }
    if (this.takeIf(LexemeKind.KW_IF)) return this.parseBranch(tok.line);
    if (this.takeIf(LexemeKind.KW_WHILE)) return this.parseLoop(tok.line);
    if (this.at(LexemeKind.SYM_LBRACE)) {
      return { kind: 'BlockStmt', statements: this.parseBlock(), line: tok.line };
    }

    return this.parseExprOrRebind(tok.line);
  }

  private parseBinding(line: number): SylhetNode {
    const ident = this.expect(LexemeKind.IDENT, "Baaji, 'player' er por variable er naam dewa lagbo!");
    let value: SylhetNode | null = null;
    if (this.takeIf(LexemeKind.OP_ASSIGN)) {
      value = this.parseExpression(0);
    }
    this.expectSemicolonOrNewline("Variable declaration sheshe semicolon (;) lagbo.");
    return { kind: 'BindingStmt', name: ident.lexeme, value, line };
  }

  private parseRoutine(line: number): SylhetNode {
    const ident = this.expect(LexemeKind.IDENT, "Baaji, 'strategy' er ekta naam dewa lagbo!");
    this.expect(LexemeKind.SYM_LPAREN, "Function naam er pore '(' lagbo.");

    const params: string[] = [];
    if (!this.at(LexemeKind.SYM_RPAREN)) {
      do {
        const p = this.expect(LexemeKind.IDENT, "Parameter er naam shothik dewa lagbo.");
        params.push(p.lexeme);
      } while (this.takeIf(LexemeKind.SYM_COMMA));
    }
    this.expect(LexemeKind.SYM_RPAREN, "Parameter list sheshe ')' lagbo.");

    const body = this.parseBlock();
    return { kind: 'RoutineDecl', name: ident.lexeme, params, body, line };
  }

  private parseYield(line: number): SylhetNode {
    let value: SylhetNode | null = null;
    if (!this.at(LexemeKind.SYM_SEMI) && !this.at(LexemeKind.SYM_RBRACE)) {
      value = this.parseExpression(0);
    }
    this.expectSemicolonOrNewline("'dew' statement sheshe semicolon (;) lagbo.");
    return { kind: 'YieldStmt', value, line };
  }

  private parseBranch(line: number): SylhetNode {
    this.expect(LexemeKind.SYM_LPAREN, "'review' er condition '(...)' e dewa lagbo.");
    const condition = this.parseExpression(0);
    this.expect(LexemeKind.SYM_RPAREN, "Condition sheshe ')' lagbo.");

    const thenBranch = this.parseBlock();
    let elseBranch: SylhetNode[] | null = null;

    if (this.takeIf(LexemeKind.KW_ELSE)) {
      if (this.takeIf(LexemeKind.KW_IF)) {
        elseBranch = [this.parseBranch(this.current().line)];
      } else {
        elseBranch = this.parseBlock();
      }
    }

    return { kind: 'BranchStmt', condition, thenBranch, elseBranch, line };
  }

  private parseLoop(line: number): SylhetNode {
    this.expect(LexemeKind.SYM_LPAREN, "'over' loop er condition '(...)' e dewa lagbo.");
    const condition = this.parseExpression(0);
    this.expect(LexemeKind.SYM_RPAREN, "Condition sheshe ')' lagbo.");
    const body = this.parseBlock();
    return { kind: 'LoopStmt', condition, body, line };
  }

  private parseBlock(): SylhetNode[] {
    this.expect(LexemeKind.SYM_LBRACE, "Block shuru korte '{' lagbo.");
    const statements: SylhetNode[] = [];
    while (!this.at(LexemeKind.SYM_RBRACE) && !this.atEnd()) {
      statements.push(this.parseStatement());
    }
    this.expect(LexemeKind.SYM_RBRACE, "Block shesh korte '}' lagbo baaji.");
    return statements;
  }

  private parseExprOrRebind(line: number): SylhetNode {
    const expr = this.parseExpression(0);

    const assignTok = this.takeIf(
      LexemeKind.OP_ASSIGN,
      LexemeKind.OP_PLUS_ASSIGN,
      LexemeKind.OP_MINUS_ASSIGN
    );

    if (assignTok) {
      if (expr.kind !== 'SymbolRef' && expr.kind !== 'IndexExpr') {
        throw new Error(`[Parser Error] Line ${line}: Invalid assignment target.`);
      }
      const value = this.parseExpression(0);
      this.expectSemicolonOrNewline("Assignment sheshe semicolon (;) lagbo.");
      return {
        kind: 'RebindStmt',
        target: expr,
        op: assignTok.lexeme as '=' | '+=' | '-=',
        value,
        line,
      };
    }

    this.expectSemicolonOrNewline("Statement sheshe semicolon (;) lagbo.");
    return { kind: 'ExprStmt', expr, line };
  }

  // Pratt Parsing (Top-Down Operator Precedence)
  private parseExpression(minBp: number): SylhetNode {
    let left = this.parsePrefix();

    while (!this.atEnd()) {
      const opTok = this.current();
      const bp = INFIX_BINDING_POWER[opTok.kind] ?? 0;
      if (bp <= minBp) break;

      this.bump();
      if (opTok.kind === LexemeKind.SYM_LPAREN) {
        const args: SylhetNode[] = [];
        if (!this.at(LexemeKind.SYM_RPAREN)) {
          do {
            args.push(this.parseExpression(0));
          } while (this.takeIf(LexemeKind.SYM_COMMA));
        }
        this.expect(LexemeKind.SYM_RPAREN, "Function call sheshe ')' lagbo.");
        left = { kind: 'InvokeExpr', callee: left, args, line: opTok.line };
      } else if (opTok.kind === LexemeKind.SYM_LBRACK) {
        const index = this.parseExpression(0);
        this.expect(LexemeKind.SYM_RBRACK, "Array index sheshe ']' lagbo.");
        left = { kind: 'IndexExpr', collection: left, index };
      } else {
        const right = this.parseExpression(bp);
        const normOp =
          opTok.kind === LexemeKind.OP_AND ? '&&' :
            opTok.kind === LexemeKind.OP_OR ? '||' :
              opTok.lexeme;
        left = { kind: 'InfixExpr', op: normOp, left, right };
      }
    }

    return left;
  }

  private parsePrefix(): SylhetNode {
    const tok = this.bump();

    switch (tok.kind) {
      case LexemeKind.LIT_NUM:
      case LexemeKind.LIT_STR:
      case LexemeKind.LIT_BOOL:
      case LexemeKind.LIT_NULL:
        return { kind: 'ConstExpr', value: tok.literal };

      case LexemeKind.IDENT:
        return { kind: 'SymbolRef', name: tok.lexeme, line: tok.line };

      case LexemeKind.OP_NOT:
      case LexemeKind.OP_MINUS:
      case LexemeKind.OP_PLUS: {
        const op = tok.kind === LexemeKind.OP_NOT ? '!' : tok.lexeme;
        return { kind: 'PrefixExpr', op, right: this.parseExpression(70) };
      }

      case LexemeKind.SYM_LPAREN: {
        const inner = this.parseExpression(0);
        this.expect(LexemeKind.SYM_RPAREN, "Parenthesis ')' bondho kora lagbo.");
        return inner;
      }

      case LexemeKind.SYM_LBRACK: {
        const items: SylhetNode[] = [];
        if (!this.at(LexemeKind.SYM_RBRACK)) {
          do {
            items.push(this.parseExpression(0));
          } while (this.takeIf(LexemeKind.SYM_COMMA));
        }
        this.expect(LexemeKind.SYM_RBRACK, "Array sheshe ']' lagbo.");
        return { kind: 'ListExpr', items };
      }

      default:
        throw new Error(`[Parser Error] Line ${tok.line}, Col ${tok.col}: Unexpected token '${tok.lexeme}'`);
    }
  }
}
