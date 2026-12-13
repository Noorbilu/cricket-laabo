# SylhetiLang v2.0 (সিলেটি ভাষা)

An educational regional dialect programming language and **6-stage compiler workbench** built for **CSE 3202: Compiler Design Sessional**.

---

## Compiler Architecture (6 Stages)

Unlike basic 4-pass toy interpreters, **SylhetiLang v2.0** implements a distinct 6-stage pipeline inside `src/compiler/`:

1. **Stage 1 — `SylhetScanner` (`src/compiler/scanner.ts`)**: Single-pass lexical scanner with inline comment stripping (`//` and `/* ... */`), compound assignment operators (`+=`, `-=`), and Bengali numeral normalization (`০-৯` to `0-9`).
2. **Stage 2 — `SyntaxParser` (`src/compiler/syntaxTree.ts`)**: **Top-Down Operator Precedence (Pratt Parser)** generating a custom `SylhetNode` AST (`SylhetModule`, `BindingStmt`, `RebindStmt`, `BranchStmt`, `LoopStmt`, `RoutineDecl`, `YieldStmt`, `InvokeExpr`, `ListExpr`, `IndexExpr`, `InfixExpr`, `PrefixExpr`).
3. **Stage 3 — `SemanticChecker` (`src/compiler/semanticAnalyzer.ts`)**: Static scope & symbol table verifier that checks variable declarations before use, enforces `dew` inside `strategy` and `out`/`dot` inside `over`, and verifies function arity.
4. **Stage 4 — `TacGenerator` (`src/compiler/irGenerator.ts`)**: Lowers the AST into linear **Three-Address Code (TAC)** intermediate representation (`t0 = manush * dam`, `IF_FALSE ... GOTO`, `PARAM`, `CALL`, etc.).
5. **Stage 5 — `Es6Emitter` (`src/compiler/jsEmitter.ts`)**: Emits clean, strict-mode ES6 JavaScript.
6. **Stage 6 — `CricketVM` (`src/compiler/vmExecutor.ts`)**: Executes the AST using lexical `ScopeFrame`s, call-depth & infinite-loop guards, and built-in **Sylheti StdLib** functions (`size`, `append`, `joinWith`, `upper`, `lower`, `toNumber`, `sqrt`).

---

## 3-Zone Next.js 14 IDE Workbench

- **Left Sidebar (`SampleSidebar.tsx`)**: VS Code-style `.syl` workspace explorer.
- **Center Editor (`CodeCanvas.tsx`)**: Line-numbered code editor with quick keyword insertion.
- **Right Inspector (`InspectorPanel.tsx`)**: Per-stage timing trace bar + tabs for **Console**, **TAC IR**, **Interactive Collapsible AST Tree (`AstTreeView.tsx`)**, **Lexemes**, **Semantic Symbols**, and **ES6 JS**.
- **Section 3 (`DocsSection.tsx`)**: Filterable card view of example docs code with one-click copy and IDE loading.

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
