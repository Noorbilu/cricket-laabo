/**
- CricketLang Lexical Scanner (Stage 1)
- Single-pass character stream scanner with inline comment stripping
- and Bengali/ASCII numeral normalization.
 */

export enum LexemeKind {
  KW_START = 'KW_START',       // matchShuru
  KW_END = 'KW_END',           // matchShesh
  KW_LET = 'KW_LET',           // player
  KW_PRINT = 'KW_PRINT',       // scoreboard / commentary
  KW_IF = 'KW_IF',             // review
  KW_ELSE = 'KW_ELSE',         // otherwise
  KW_WHILE = 'KW_WHILE',       // over
  KW_FN = 'KW_FN',             // strategy
  KW_RETURN = 'KW_RETURN',     // dew / deliver
  KW_BREAK = 'KW_BREAK',       // out
  KW_CONTINUE = 'KW_CONTINUE', // dot

  LIT_BOOL = 'LIT_BOOL',       // six / wicket
  LIT_NULL = 'LIT_NULL',       // noball
  LIT_NUM = 'LIT_NUM',
  LIT_STR = 'LIT_STR',
  IDENT = 'IDENT',

  OP_ASSIGN = '=',
  OP_PLUS_ASSIGN = '+=',
  OP_MINUS_ASSIGN = '-=',
  OP_PLUS = '+',
  OP_MINUS = '-',
  OP_MUL = '*',
  OP_DIV = '/',
  OP_MOD = '%',

  OP_EQ = '==',
  OP_NEQ = '!=',
  OP_LT = '<',
  OP_LTE = '<=',
  OP_GT = '>',
  OP_GTE = '>=',

  OP_AND = '&&',               // and / &&
  OP_OR = '||',                // or / ||
  OP_NOT = '!',                // not / !

  SYM_LPAREN = '(',
  SYM_RPAREN = ')',
  SYM_LBRACE = '{',
  SYM_RBRACE = '}',
  SYM_LBRACK = '[',
  SYM_RBRACK = ']',
  SYM_SEMI = ';',
  SYM_COMMA = ',',

  END_OF_INPUT = 'END_OF_INPUT',
}

export interface Lexeme {
  kind: LexemeKind;
  lexeme: string;
  literal: string | number | boolean | null;
  line: number;
  col: number;
}

const RESERVED_WORDS: Record<string, { kind: LexemeKind; literal?: boolean | null }> = {
  matchShuru: { kind: LexemeKind.KW_START },
  matchShesh: { kind: LexemeKind.KW_END },
  player: { kind: LexemeKind.KW_LET },
  scoreboard: { kind: LexemeKind.KW_PRINT },
  commentary: { kind: LexemeKind.KW_PRINT },
  review: { kind: LexemeKind.KW_IF },
  otherwise: { kind: LexemeKind.KW_ELSE },
  over: { kind: LexemeKind.KW_WHILE },
  strategy: { kind: LexemeKind.KW_FN },
  dew: { kind: LexemeKind.KW_RETURN },
  deliver: { kind: LexemeKind.KW_RETURN },
  out: { kind: LexemeKind.KW_BREAK },
  dot: { kind: LexemeKind.KW_CONTINUE },
  six: { kind: LexemeKind.LIT_BOOL, literal: true },
  wicket: { kind: LexemeKind.LIT_BOOL, literal: false },
  noball: { kind: LexemeKind.LIT_NULL, literal: null },
  and: { kind: LexemeKind.OP_AND },
  or: { kind: LexemeKind.OP_OR },
  not: { kind: LexemeKind.OP_NOT },
};

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

export interface ScanOutput {
  lexemes: Lexeme[];
  commentCount: number;
  lineCount: number;
}

export class SylhetScanner {
  private readonly src: string;
  private idx = 0;
  private line = 1;
  private col = 1;
  private commentCount = 0;

  constructor(source: string) {
    this.src = source;
  }

  scanAll(): ScanOutput {
    const lexemes: Lexeme[] = [];

    while (!this.eof()) {
      this.skipTrivia();
      if (this.eof()) break;

      const startLine = this.line;
      const startCol = this.col;
      const ch = this.curr();

      if (ch === '"' || ch === "'") {
        lexemes.push(this.scanString(ch, startLine, startCol));
        continue;
      }

      if (this.isDigitChar(ch)) {
        lexemes.push(this.scanNumber(startLine, startCol));
        continue;
      }

      if (this.isIdentStart(ch)) {
        lexemes.push(this.scanWord(startLine, startCol));
        continue;
      }

      lexemes.push(this.scanSymbolOrOp(startLine, startCol));
    }

    lexemes.push({
      kind: LexemeKind.END_OF_INPUT,
      lexeme: '<EOF>',
      literal: null,
      line: this.line,
      col: this.col,
    });

    return {
      lexemes,
      commentCount: this.commentCount,
      lineCount: this.line,
    };
  }

  private eof(): boolean {
    return this.idx >= this.src.length;
  }

  private curr(offset = 0): string {
    return this.src[this.idx + offset] ?? '';
  }

  private step(): string {
    const ch = this.src[this.idx++] ?? '';
    if (ch === '\n') {
      this.line++;
      this.col = 1;
    } else {
      this.col++;
    }
    return ch;
  }

  private skipTrivia(): void {
    while (!this.eof()) {
      const ch = this.curr();
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
        this.step();
      } else if (ch === '/' && this.curr(1) === '/') {
        this.commentCount++;
        while (!this.eof() && this.curr() !== '\n') {
          this.step();
        }
      } else if (ch === '/' && this.curr(1) === '*') {
        this.commentCount++;
        this.step();
        this.step();
        while (!this.eof() && !(this.curr() === '*' && this.curr(1) === '/')) {
          this.step();
        }
        if (this.eof()) {
          throw new Error(`[Scanner Error] Line ${this.line}: Block comment '/*' is never closed.`);
        }
        this.step();
        this.step();
      } else {
        break;
      }
    }
  }

  private isDigitChar(ch: string): boolean {
    return (ch >= '0' && ch <= '9') || ch in BENGALI_DIGITS;
  }

  private isIdentStart(ch: string): boolean {
    return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_';
  }

  private isIdentPart(ch: string): boolean {
    return this.isIdentStart(ch) || (ch >= '0' && ch <= '9');
  }

  private scanNumber(startLine: number, startCol: number): Lexeme {
    let raw = '';
    let normalized = '';

    while (!this.eof() && this.isDigitChar(this.curr())) {
      const c = this.step();
      raw += c;
      normalized += BENGALI_DIGITS[c] ?? c;
    }

    if (this.curr() === '.' && this.isDigitChar(this.curr(1))) {
      raw += this.step();
      normalized += '.';
      while (!this.eof() && this.isDigitChar(this.curr())) {
        const c = this.step();
        raw += c;
        normalized += BENGALI_DIGITS[c] ?? c;
      }
    }

    return {
      kind: LexemeKind.LIT_NUM,
      lexeme: raw,
      literal: Number(normalized),
      line: startLine,
      col: startCol,
    };
  }

  private scanString(quote: string, startLine: number, startCol: number): Lexeme {
    this.step(); // opening quote
    let value = '';

    while (!this.eof() && this.curr() !== quote) {
      if (this.curr() === '\n') {
        throw new Error(`[Scanner Error] Line ${startLine}, Col ${startCol}: String literal must end on the same line.`);
      }
      if (this.curr() === '\\') {
        this.step();
        const esc = this.step();
        if (esc === 'n') value += '\n';
        else if (esc === 't') value += '\t';
        else value += esc;
      } else {
        value += this.step();
      }
    }

    if (this.eof()) {
      throw new Error(`[Scanner Error] Line ${startLine}, Col ${startCol}: String quote (${quote}) is never closed.`);
    }
    this.step(); // closing quote

    return {
      kind: LexemeKind.LIT_STR,
      lexeme: `${quote}${value}${quote}`,
      literal: value,
      line: startLine,
      col: startCol,
    };
  }

  private scanWord(startLine: number, startCol: number): Lexeme {
    let word = '';
    while (!this.eof() && this.isIdentPart(this.curr())) {
      word += this.step();
    }

    const reserved = Object.prototype.hasOwnProperty.call(RESERVED_WORDS, word)
      ? RESERVED_WORDS[word]
      : undefined;
    if (reserved) {
      return {
        kind: reserved.kind,
        lexeme: word,
        literal: reserved.literal !== undefined ? reserved.literal : word,
        line: startLine,
        col: startCol,
      };
    }

    return {
      kind: LexemeKind.IDENT,
      lexeme: word,
      literal: word,
      line: startLine,
      col: startCol,
    };
  }

  private scanSymbolOrOp(startLine: number, startCol: number): Lexeme {
    const ch = this.step();
    const next = this.curr();

    const twoCharMap: Record<string, LexemeKind> = {
      '==': LexemeKind.OP_EQ,
      '!=': LexemeKind.OP_NEQ,
      '<=': LexemeKind.OP_LTE,
      '>=': LexemeKind.OP_GTE,
      '&&': LexemeKind.OP_AND,
      '||': LexemeKind.OP_OR,
      '+=': LexemeKind.OP_PLUS_ASSIGN,
      '-=': LexemeKind.OP_MINUS_ASSIGN,
    };

    const pair = ch + next;
    if (pair in twoCharMap) {
      this.step();
      return { kind: twoCharMap[pair], lexeme: pair, literal: pair, line: startLine, col: startCol };
    }

    const singleCharMap: Record<string, LexemeKind> = {
      '=': LexemeKind.OP_ASSIGN,
      '+': LexemeKind.OP_PLUS,
      '-': LexemeKind.OP_MINUS,
      '*': LexemeKind.OP_MUL,
      '/': LexemeKind.OP_DIV,
      '%': LexemeKind.OP_MOD,
      '<': LexemeKind.OP_LT,
      '>': LexemeKind.OP_GT,
      '!': LexemeKind.OP_NOT,
      '(': LexemeKind.SYM_LPAREN,
      ')': LexemeKind.SYM_RPAREN,
      '{': LexemeKind.SYM_LBRACE,
      '}': LexemeKind.SYM_RBRACE,
      '[': LexemeKind.SYM_LBRACK,
      ']': LexemeKind.SYM_RBRACK,
      ';': LexemeKind.SYM_SEMI,
      ',': LexemeKind.SYM_COMMA,
    };

    if (ch in singleCharMap) {
      return { kind: singleCharMap[ch], lexeme: ch, literal: ch, line: startLine, col: startCol };
    }

    throw new Error(`[Scanner Error] Line ${startLine}, Col ${startCol}: Unknown symbol '${ch}'.`);
  }
}

export { SylhetScanner as CricketScanner };