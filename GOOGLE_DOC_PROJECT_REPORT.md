# CSE 3202: COMPILER DESIGN SESSIONAL
## COMPREHENSIVE LAB PROJECT REPORT

---

# PROJECT TITLE:
# SylhetiLang (ক্রিকেট ভাষা)
### An Educational Regional Dialect-Based Toy Programming Language with a 5-Phase Compiler Architecture

**Course Code:** CSE 3202  
**Course Title:** Compiler Design Sessional  
**Academic Year / Semester:** 6th Semester  
**Department:** Department of Computer Science & Engineering  

---

## ABSTRACT

Programming languages designed around cultural and regional dialects have gained widespread popularity as educational and recreational tools (e.g., Bhailang, BongLang). **SylhetiLang** is a complete, custom programming language and multi-phase compiler system created for the CSE 3202 Compiler Design Sessional. Grounded in the distinct vocabulary and idioms of the Sylheti dialect (spoken in Sylhet, Srimangal, and the British-Bangladeshi diaspora), SylhetiLang implements a rigorous, from-scratch 5-phase compiler pipeline:
1. **Phase 0:** Preprocessor (Line tracking, single/multi-line comment stripping, macro sanitization).
2. **Phase 1:** Lexical Analysis (Tokenizer supporting keywords, Unicode Bengali literals, numbers, operators, and exact source coordinates).
3. **Phase 2:** Syntax Analysis (Hand-written LL(1) Recursive Descent Parser with Precedence Climbing for binary expressions producing an ESTree-compatible Abstract Syntax Tree).
4. **Phase 3:** Code Generation / Transpiler (AST to modern V8 Engine ECMAScript / JavaScript).
5. **Phase 4:** Runtime Evaluation (Tree-walk interpreter featuring an Environment Symbol Table supporting lexical scoping, variable shadowing, call frames, and infinite loop safety guards).

The project is packaged with a modern, responsive web studio developed using Next.js 14, Tailwind CSS, and Lucide React, featuring real-time code editing, token streaming inspection, AST JSON tree rendering, terminal console output, and Bhailang-inspired interactive documentation cards.

---

## TABLE OF CONTENTS

1. **Introduction & Motivation**
2. **Language Specification & Lexicon**
   - 2.1 Keyword Dictionary & JavaScript Mapping
   - 2.2 Data Types & Literals
   - 2.3 Formal Grammar (BNF Notation)
3. **Compiler Architecture & Pipeline Phases**
   - 3.1 Pipeline Flowchart
   - 3.2 Phase 0: Preprocessor
   - 3.3 Phase 1: Lexical Analyzer (Tokenizer)
   - 3.4 Phase 2: Syntax Analyzer (Recursive Descent Parser)
   - 3.5 Phase 3: Abstract Syntax Tree (AST) Design
   - 3.6 Phase 4: JavaScript Transpiler (Code Generation)
   - 3.7 Phase 5: Runtime Interpreter & Environment Symbol Table
4. **Key Algorithms & Design Choices**
   - 4.1 Precedence Climbing for Expression Parsing
   - 4.2 Lexical Scoping & Variable Shadowing
   - 4.3 Runtime Safety & Infinite Loop Guard
5. **System Implementation & Web Studio (Next.js 14)**
   - 5.1 Editor & Compiler Studio Architecture
   - 5.2 Bhailang-Style Documentation Cards
6. **Experimental Verification & Test Cases**
   - 6.1 Test Case 1: Variables & Arithmetic Math
   - 6.2 Test Case 2: Conditional Statements (If-Else)
   - 6.3 Test Case 3: Loop Constructs (While Loop)
   - 6.4 Test Case 4: Array Literals & Index Access
   - 6.5 Test Case 5: Functions, Parameters, and Return Values
7. **CSE 3202 Lab Viva Defense Guide**
8. **Conclusion & Future Directions**

---

## 1. INTRODUCTION & MOTIVATION

In introductory compiler design courses, traditional textbooks focus predominantly on C, Java, or Pascal subsets. While conceptually sound, students often find the bridge between theoretical compiler phases (Grammars, Automata, Parsing Tables) and modern software engineering abstract. 

Inspired by cultural programming languages such as **Bhailang** (Hindi-slang) and **BongLang** (Bengali), **SylhetiLang** was conceived to bring cultural relevance and humor to compiler construction without compromising academic and theoretical rigor. Sylheti is one of the most vibrant regional dialects of the Bengali language, renowned for its phonetics, distinct vocabulary, and deep connection to tea estates and diaspora culture.

### Project Goals:
- Build a hand-crafted compiler pipeline entirely in pure JavaScript/TypeScript without relying on external parser generators (like Lex/Yacc, ANTLR, or Babel).
- Provide dual execution targets: direct AST tree-walk evaluation through a scoped symbol table and source-to-source translation (transpilation) to standard JavaScript.
- Deliver an interactive, professional web application built on Next.js 14 for live demonstration and defense.

---

## 2. LANGUAGE SPECIFICATION & LEXICON

### 2.1 Keyword Dictionary & JavaScript Mapping

| Sylheti Keyword | JS Equivalent | Category | Description | Syntax Example |
| :--- | :--- | :--- | :--- | :--- |
| `matchShuru` | `Program Start` | Delimiter | Mandatory entry keyword for every program | `matchShuru` |
| `matchShesh` | `Program End` | Delimiter | Mandatory exit keyword concluding every program | `matchShesh` |
| `player` | `let` / `const` | Declaration | Allocates and binds a variable in the current lexical scope | `player dam = 250;` |
| `scoreboard` / `commentary` | `console.log(...)` | I/O | Standard output print statement to console | `scoreboard "ও বাাজি!";` |
| `review` | `if` | Control Flow | Evaluates boolean expression and branches conditionally | `review (dam > 200) { ... }` |
| `otherwise` | `else` | Control Flow | Fallback alternative branch if condition evaluates to false | `otherwise { ... }` |
| `over` | `while` | Loop | Iterative loop executing while predicate holds truthy | `over (count > 0) { ... }` |
| `strategy` | `function` | Subroutine | Declares a named function with parameter bindings | `strategy hishab(a, b) { ... }` |
| `deliver` | `return` | Subroutine | Returns a computed value from a function call | `dew a + b;` |
| `out` | `break` | Loop Control | Immediately breaks execution of the nearest enclosing loop | `out;` |
| `dot` | `continue` | Loop Control | Advances execution to the next iteration of the loop | `dot;` |
| `six` | `true` | Boolean | Authentic Sylheti boolean literal representing Truth | `player shotti = six;` |
| `wicket` | `false` | Boolean | Authentic Sylheti boolean literal representing Falsehood | `player bhua = wicket;` |
| `noball` | `null` | Null Value | Represents an empty, unassigned, or null state | `player packet = noball;` |
| `and` | `&&` | Logical Operator| Short-circuiting logical AND | `review (a and b) { ... }` |
| `or` | `\|\|` | Logical Operator| Short-circuiting logical OR | `review (a or b) { ... }` |
| `not` | `!` | Logical Operator| Logical negation (Unary NOT) | `review (not ready) { ... }` |

### 2.2 Data Types & Literals
- **Numeric Literals:** Supports integer and floating-point representations in both Western Arabic digits (`0-9`) and Eastern Bengali numerals (`০-৯`). The lexer normalizes Bengali digits internally.
- **String Literals:** Enclosed in double (`"..."`) or single (`'...'`) quotes with full escape sequence parsing (`\n`, `\t`, `\r`, `\"`, `\\`).
- **Boolean Literals:** `six` (true) and `wicket` (false).
- **Null Literal:** `noball` (null).
- **Array Literals:** Heterogeneous dynamic collections delineated by `[ ... ]`.

### 2.3 Formal Grammar (BNF Notation)

```
Program           ::= "matchShuru" Statement* "matchShesh"
Statement         ::= VarDecl
                    | PrintStmt
                    | IfStmt
                    | WhileStmt
                    | FuncDecl
                    | ReturnStmt
                    | BreakStmt
                    | ContinueStmt
                    | BlockStmt
                    | ExprOrAssignStmt

VarDecl           ::= "player" IDENTIFIER ("=" Expression)? ";"
PrintStmt         ::= ("scoreboard" | "commentary") Expression ";"
IfStmt            ::= "review" "(" Expression ")" "{" Statement* "}" ("otherwise" ("{" Statement* "}" | IfStmt))?
WhileStmt         ::= "over" "(" Expression ")" "{" Statement* "}"
FuncDecl          ::= "strategy" IDENTIFIER "(" (IDENTIFIER ("," IDENTIFIER)*)? ")" "{" Statement* "}"
ReturnStmt        ::= "dew" Expression? ";"
BreakStmt         ::= "out" ";"
ContinueStmt      ::= "dot" ";"
BlockStmt         ::= "{" Statement* "}"
ExprOrAssignStmt  ::= (IDENTIFIER | MemberExpr) "=" Expression ";"
                    | Expression ";"

Expression        ::= LogicalOr
LogicalOr         ::= LogicalAnd (("or" | "||") LogicalAnd)*
LogicalAnd        ::= Equality (("and" | "&&") Equality)*
Equality          ::= Relational (("==" | "!=") Relational)*
Relational        ::= Additive (("<" | "<=" | ">" | ">=") Additive)*
Additive          ::= Multiplicative (("+" | "-") Multiplicative)*
Multiplicative    ::= Unary (("*" | "/" | "%") Unary)*
Unary             ::= ("na" | "!" | "-" | "+") Unary | CallOrMember
CallOrMember      ::= Primary ("(" (Expression ("," Expression)*)? ")" | "[" Expression "]")*
Primary           ::= NUMBER | STRING | "six" | "wicket" | "noball" | IDENTIFIER | ArrayLiteral | "(" Expression ")"
ArrayLiteral      ::= "[" (Expression ("," Expression)*)? "]"
```

---

## 3. COMPILER ARCHITECTURE & PIPELINE PHASES

### 3.1 Pipeline Overview

```
[ Sylheti Source Code (.syl) ]
               │
               ▼
┌──────────────────────────────────────────────┐
│ Phase 0: Preprocessor (preprocessor.ts)     │
│ - Comment Filtering (//, /* ... */)          │
│ - Line Tracking preservation                 │
└──────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│ Phase 1: Lexical Analyzer (lexer.ts)         │
│ - Regular Expression & Character Scanning    │
│ - Token Stream with line/column coordinates  │
└──────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│ Phase 2: Syntax Analyzer (parser.ts)         │
│ - LL(1) Recursive Descent Parsing            │
│ - Precedence Climbing for Expressions        │
└──────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│ Abstract Syntax Tree (AST Node JSON)         │
└──────────────────────────────────────────────┘
         │                           │
         ▼                           ▼
┌─────────────────────────┐ ┌──────────────────────────────────────┐
│ Phase 3: Transpiler     │ │ Phase 4: Runtime Interpreter         │
│ (transpiler.ts)         │ │ (interpreter.ts)                     │
│ Target: Modern ES6+ JS  │ │ Lexical Environment (Symbol Table)   │
└─────────────────────────┘ └──────────────────────────────────────┘
```

### 3.2 Phase 0: Preprocessor
The preprocessor removes single-line (`// ...`) and multi-line (`/* ... */`) comments before tokens are created. Crucially, when processing multi-line comments, it preserves newline characters (`\n`) so that syntax error line numbers reported by subsequent phases correspond exactly to the developer's original source file.

### 3.3 Phase 1: Lexical Analyzer (Tokenizer)
The lexer advances through the input string one character at a time using lookahead (`peek(0)` and `peek(1)`). It categorizes lexemes into discrete `Token` objects containing:
- `type`: Category from the `TokenType` enumeration.
- `value`: Evaluated numeric, string, or identifier value.
- `line` & `column`: Exact 1-based text coordinate for diagnostic reporting.

### 3.4 Phase 2: Syntax Analyzer (Parser)
The parser accepts the token array and verifies compliance with the grammar. It constructs the AST using top-down recursive descent. If an unexpected token is encountered, a detailed error with dialect flavor is generated, specifying expected vs. actual tokens along with line numbers.

### 3.5 Phase 3: Abstract Syntax Tree (AST) Design
The AST represents the hierarchical syntactic structure of the source code. Nodes include:
- `Program`: Root node containing top-level statement arrays.
- `VariableDeclaration`: Binds identifier to an expression.
- `PrintStatement`: Wraps an expression for stdout.
- `IfStatement`: Test predicate, consequent body, and optional alternate branch.
- `WhileStatement`: Loop test condition and body statements.
- `FunctionDeclaration`: Subroutine name, parameter list, and block body.
- `BinaryExpression` & `UnaryExpression`: Operator and operand nodes.
- `ArrayLiteral` & `MemberExpression`: Array allocations and bracket access.

### 3.6 Phase 4: JavaScript Transpiler (Code Generation)
The `Transpiler` class walks the AST recursively and serializes each node into equivalent, formatted ECMAScript 6+ code. This demonstrates source-to-source compilation, allowing SylhetiLang programs to run natively inside any V8 JavaScript engine.

### 3.7 Phase 5: Runtime Interpreter & Environment Symbol Table
The `Interpreter` class evaluates AST nodes directly via an **Environment Symbol Table**. The `Environment` manages bindings using a JavaScript `Map`. To support block-scoped variables and closures, environments are chained: each local scope maintains a reference to its enclosing parent scope (`this.parent`). Lookup and assignment traverse this chain upwards, providing standard **Lexical Scoping** and **Variable Shadowing**.

---

## 4. KEY ALGORITHMS & DESIGN CHOICES

### 4.1 Precedence Climbing Hierarchy Table

To eliminate ambiguity without relying on left-recursion (which causes infinite loops in top-down parsers), expressions are parsed via precedence climbing across 7 levels:

| Precedence Level | Operators | Associativity | Method in Parser |
| :--- | :--- | :--- | :--- |
| 1 (Lowest) | `or`, `\|\|` | Left-to-Right | `logicalOr()` |
| 2 | `and`, `&&` | Left-to-Right | `logicalAnd()` |
| 3 | `==`, `!=` | Left-to-Right | `equality()` |
| 4 | `<`, `<=`, `>`, `>=` | Left-to-Right | `relational()` |
| 5 | `+`, `-` | Left-to-Right | `additive()` |
| 6 | `*`, `/`, `%` | Left-to-Right | `multiplicative()` |
| 7 (Highest) | `not`, `!`, `-`, `+` (unary) | Right-to-Left | `unary()` |

### 4.2 Lexical Scoping & Variable Shadowing
When entering a new block statement (`{ ... }`), function call, or loop iteration, the interpreter spawns a new child environment (`new Environment(currentEnv)`). New declarations (`player x = ...`) bind strictly to the local scope. If an identifier with the same name exists in an outer scope, the inner definition shadows it without mutating the parent value.

### 4.3 Runtime Safety & Infinite Loop Protection
To prevent browser freezing caused by unintentional infinite loops, the `WhileStatement` interpreter loop includes an iteration guard of **100,000 cycles**. Exceeding this threshold throws a graceful runtime exception rather than locking the UI thread.

---

## 5. SYSTEM IMPLEMENTATION & WEB STUDIO (NEXT.JS 14)

The frontend is implemented as a modern single-page application using Next.js 14 App Router:
- **Hero Section:** Features authentic imagery representing Sylhet and Srimangal tea gardens with quick-start action buttons.
- **Compiler Playground:**
  - **Editor Pane:** Custom code editor with real-time line numbering, tab support (2 spaces indentation), and one-click snippet injection toolbar (`+ player`, `+ scoreboard`, `+ review`, `+ over`).
  - **Compiler Studio:** Tabbed diagnostic panel displaying:
    1. *Console Tab:* Live terminal execution output with success chimes and error highlights.
    2. *Token Stream Tab:* Filterable table displaying token sequence, lexeme, and position.
    3. *AST Tree Tab:* Formatted, color-coded JSON tree representation of the compiled AST.
    4. *Transpiler Tab:* Pure ES6+ JavaScript generated in real time.
- **Section 3: Bhailang-Style Documentation Cards:** 8 interactive cards for syntax categories, each with a one-click copy button and an "এডিটরে চালান ⚡" button that loads the snippet into the live editor and runs it instantly.
- **Keyword Reference Table:** A complete, comprehensive lookup table of all Sylheti keywords.

---

## 6. EXPERIMENTAL VERIFICATION & TEST CASES

### Test Case 1: Variables, Math & Formatting
**Source Code:**
```sylheti
matchShuru
  player mangsho_kg = 4;
  player mangsho_dam = 780;
  player satkora = 150;
  player mot_bill = (mangsho_kg * mangsho_dam) + satkora;

  scoreboard "দাওয়াতের মোট বিল (টাকা):";
  scoreboard mot_bill;
matchShesh
```
**Expected Output:**
```
>> দাওয়াতের মোট বিল (টাকা):
>> 3270
```

### Test Case 2: Conditionals (If-Else)
**Source Code:**
```sylheti
matchShuru
  player bank_taka = 135000;
  player flight_dam = 98000;

  review (bank_taka >= flight_dam) {
    scoreboard "আরে বাাজি! লন্ডনের বিমানের টিকিট কাটি লাও!";
  } otherwise {
    scoreboard "বাাজি, টেকাটুকা একটু কমতি আছে!";
  }
matchShesh
```
**Expected Output:**
```
>> আরে বাাজি! লন্ডনের বিমানের টিকিট কাটি লাও!
```

### Test Case 3: While Loop Iteration
**Source Code:**
```sylheti
matchShuru
  player layer = 1;
  over (layer <= 7) {
    scoreboard "সাত রঙের চায়ের লেয়ার:";
    scoreboard layer;
    layer = layer + 1;
  }
matchShesh
```
**Expected Output:**
```
>> সাত রঙের চায়ের লেয়ার:
>> 1
>> ...
>> 7
```

### Test Case 4: Array Allocation and Indexing
**Source Code:**
```sylheti
matchShuru
  player bagan = ["মালনীছড়া", "লাক্কাতুরা", "শ্রীমঙ্গল ফিনলে"];
  scoreboard bagan[0];
  scoreboard bagan[2];
matchShesh
```
**Expected Output:**
```
>> মালনীছড়া
>> শ্রীমঙ্গল ফিনলে
```

### Test Case 5: Function Declaration and Return
**Source Code:**
```sylheti
matchShuru
  strategy hishab(mehman, rate) {
    player vat = 150;
    dew (mehman * rate) + vat;
  }
  player total = hishab(5, 300);
  scoreboard total;
matchShesh
```
**Expected Output:**
```
>> 1650
```

---

## 7. CSE 3202 LAB VIVA DEFENSE GUIDE

### Q1: What parsing technique does SylhetiLang use?
**Answer:** SylhetiLang uses a top-down **LL(1) Recursive Descent Parser**. It utilizes 1-token lookahead (`peek`) to select production rules without backtracking. Operator precedence is managed using the **Precedence Climbing** algorithm to construct an unambiguous Abstract Syntax Tree.

### Q2: Why is an Abstract Syntax Tree (AST) necessary instead of executing tokens directly?
**Answer:** A raw token stream lacks structural and hierarchical context (such as nested blocks, precedence, and associativity). An AST abstracts away concrete syntax details (e.g., semicolons, whitespace, parenthesis grouping) into a clean, hierarchical tree that can be easily validated, optimized, transpiled, or evaluated by the interpreter.

### Q3: How is the Symbol Table implemented?
**Answer:** The Symbol Table is implemented using an `Environment` class backed by a hash map (`Map<string, any>`). To handle block scoping, nested loops, and function closures, each `Environment` holds a reference to its outer parent scope (`this.parent`). Variable lookup recursively traverses the parent chain, enforcing **Lexical Scoping** and enabling **Variable Shadowing**.

### Q4: What is the difference between your Transpiler and Interpreter?
**Answer:** 
- The **Transpiler** is a source-to-source code generator: it traverses the AST and produces standard, equivalent ECMAScript (JavaScript) code that can be run on Node.js or in any browser V8 engine.
- The **Interpreter** is a runtime tree-walk evaluator: it directly executes the AST in-memory using the Environment symbol table, maintaining runtime state, return signals, and control flow.

### Q5: How does the compiler handle syntax and runtime errors?
**Answer:** 
- **Lexer errors** detect unrecognized characters or unclosed strings, specifying exact line and column coordinates.
- **Parser errors** catch misplaced or missing tokens (e.g., missing semicolons or missing `matchShesh`), indicating the expected token vs. received token.
- **Runtime errors** trap undefined variable lookups, invalid assignments, zero divisions, and infinite loops via an iteration threshold guard.

---

## 8. CONCLUSION & FUTURE DIRECTIONS

**SylhetiLang** successfully demonstrates the complete compiler lifecycle from source preprocessing to scoped runtime evaluation and JavaScript code generation. By adopting authentic Sylheti dialect idioms, it proves that domain-specific languages can be engaging while strictly adhering to classical compiler design principles.

### Future Enhancements:
1. Native Bytecode VM (compiling AST to custom bytecode instructions).
2. Static Type Checking & Semantic Type Inference.
3. Import/Module system allowing multi-file Sylheti programs (`dakhil "another.syl";`).
4. Standalone CLI binary distribution using Node/Pkg.

---
*End of Project Report*
