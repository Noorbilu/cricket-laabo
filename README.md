# CricketLang v2.0 (ক্রিকেট ল্যাঙ্গুয়েজ)

A cricket-themed educational programming language and **6-stage compiler workbench** built for **CSE 3202: Compiler Design Sessional**.

---

## Compiler Architecture (6 Stages)

**CricketLang v2.0** implements a 6-stage compilation and execution pipeline inside `src/compiler/`:

1. **Stage 1 — `SylhetScanner` / `CricketScanner` (`src/compiler/scanner.ts`)**: Single-pass lexical scanner with inline (`//`) and block (`/* ... */`) comment stripping, compound assignment operators (`+=`, `-=`), and Bengali/ASCII numeral normalization (`০-৯` to `0-9`).
2. **Stage 2 — `SyntaxParser` (`src/compiler/syntaxTree.ts`)**: **Top-Down Operator Precedence (Pratt Parser)** generating the AST (`SylhetModule`, `BindingStmt`, `RebindStmt`, `OutputStmt`, `BranchStmt`, `LoopStmt`, `RoutineDecl`, `YieldStmt`, `HaltStmt`, `SkipStmt`, `BlockStmt`, `ExprStmt`, `InfixExpr`, `PrefixExpr`, `InvokeExpr`, `ListExpr`, `IndexExpr`, `SymbolRef`, `ConstExpr`).
3. **Stage 3 — `SemanticChecker` / `CricketSemanticChecker` (`src/compiler/semanticAnalyzer.ts`)**: Static scope & symbol table verifier that validates variable declarations before use, enforces `dew`/`deliver` inside `strategy` and `out`/`dot` inside `over`, registers standard library functions, and checks function arity.
4. **Stage 4 — `TacGenerator` (`src/compiler/irGenerator.ts`)**: Lowers the AST into linear **Three-Address Code (TAC)** intermediate representation (`BEGIN_PROG`, `END_PROG`, `ASSIGN`, `ARR_NEW`, `ARR_GET`, `ARR_SET`, `PRINT`, `IF_FALSE`, `GOTO`, `LABEL`, `FUNC_BEGIN`, `FUNC_END`, `RETURN`, `PARAM`, `CALL`).
5. **Stage 5 — `Es6Emitter` / `CricketEmitter` (`src/compiler/jsEmitter.ts`)**: Emits strict-mode ES6 JavaScript code (`'use strict';`) and maps built-in standard library calls to JavaScript equivalents.
6. **Stage 6 — `CricketVM` (`src/compiler/vmExecutor.ts`)**: Executes the AST using lexical `ScopeFrame`s, recursion/call-depth and loop-iteration guards, and built-in standard library functions (`size`, `upper`, `lower`, `joinWith`, `append`, `toNumber`, `sqrt`).

---

## Language Keywords & Operators

- **Program Bounds**: `matchShuru` ... `matchShesh`
- **Variables & Output**: `player`, `scoreboard` / `commentary`
- **Conditionals & Loops**: `review`, `otherwise`, `over`, `out`, `dot`
- **Functions & Return**: `strategy`, `dew` / `deliver`
- **Literals & Logical Keywords**: `six` (`true`), `wicket` (`false`), `noball` (`null`), `and`, `or`, `not`
- **Operators**: `=`, `+=`, `-=`, `+`, `-`, `*`, `/`, `%`, `==`, `!=`, `<`, `<=`, `>`, `>=`, `&&`, `||`, `!`

---

## IDE Workbench

- **Workspace Explorer (`SampleSidebar.tsx`)**: `.cric` sample programs (`batting_innings.cric`, `hello_cricket.cric`, `ticket_bill.cric`, `drs_review.cric`, `one_over.cric`, `cricket_stdlib.cric`, `batting_order.cric`).
- **Code Editor (`CodeCanvas.tsx`)**: Line-numbered code editor with quick keyword insertion and execution trigger.
- **Inspector Panel (`InspectorPanel.tsx`)**: Stage-by-stage timing trace plus tabs for **Console**, **TAC IR**, **AST Tree (`AstTreeView.tsx`)**, **Lexemes**, **Semantic Symbols**, and **ES6 JS**.
- **Documentation (`DocsSection.tsx`)**: Filterable syntax cards and examples with copy and IDE load support.

---

## Running Locally

```bash
npm install
npm run dev