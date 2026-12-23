// Independent practice examples only. Replace with reviewed, licensed material.
export const compiler = [
  [1,8,1,'Compiler phases','Explain how a compiler translates a source program.',[
    'Lexical analysis groups characters into tokens. Syntax analysis builds a tree using the grammar. Semantic analysis checks declarations, types and permitted operations.',
    'Intermediate code generation expresses the checked tree using simpler operations. Optimization removes unnecessary work while preserving observable behaviour. Code generation selects target instructions and registers.',
    'For x = 2 + 3 * 4, the parser groups multiplication first. For ordinary integers, constant folding reduces the expression to x = 14. The compiler can then emit a single assignment.',
    'The symbol table supplies declaration and scope information across phases. Each phase can report errors with source locations.'
  ],'Tokens -> syntax tree -> checked tree -> intermediate code -> optimized code -> target code'],
  [1,8,3,'Lexical analysis','Describe the role of the lexical analyzer with an example.',[
    'The scanner reads source characters and recognizes lexemes using token patterns. It typically skips comments and insignificant whitespace.',
    'For count = 10, it returns an identifier, assignment operator and integer literal. The identifier can carry a reference to its symbol table entry.',
    'The scanner also tracks positions and reports invalid characters. The parser consumes the resulting tokens.'
  ]],
  [1,2,2,'Tokens','Distinguish a token from a lexeme.', ['A token names a category such as identifier. A lexeme is the actual matching text, for example count.']],
  [2,8,1,'Predictive parsing','Explain FIRST and FOLLOW using a nullable production.',[
    'FIRST contains terminals that can begin strings derived from a symbol. Include epsilon when the symbol can derive the empty string.',
    'FOLLOW contains terminals that can immediately follow a nonterminal. The start symbol also has the end marker in its FOLLOW set.',
    'In the grammar below, FIRST(A) contains a and epsilon. FOLLOW(A) contains b because b appears directly after A. FIRST(S) contains a and b.',
    'With lookahead a, select A -> a. With b, select A -> epsilon. This leaves b available for the next match.'
  ],'S -> A b\nA -> a | epsilon'],
  [2,8,3,'Left recursion','Eliminate direct left recursion from E -> E + T | T.',[
    'A recursive descent procedure for E would immediately call itself without consuming input. Separate the base alternative T from the repeated suffix + T.',
    'Introduce a helper R that recognizes zero or more suffixes. The result accepts the same sequences of terms. Fold terms from the left to preserve left associativity.'
  ],'E -> T R\nR -> + T R | epsilon'],
  [2,2,2,'Parsing','What is a shift action?', ['A shift consumes the next input token and pushes the corresponding information onto the parser stack.']],
  [3,8,1,'Intermediate code','Generate three-address code for x = (a + b) * (c - d).',[
    'Three-address code decomposes a complex expression into simple operations with at most two source operands and one destination.',
    'Compute the parenthesized subexpressions independently. Save their results in temporaries, then multiply them and assign the result to x.',
    'Each operation can also be stored as a quadruple with operator, argument one, argument two and result. The first instruction becomes (+, a, b, t1).'
  ],'t1 = a + b\nt2 = c - d\nx = t1 * t2'],
  [3,8,3,'Syntax trees','Compare parse trees and abstract syntax trees.',[
    'A parse tree records the grammar productions used during derivation. Its internal nodes represent nonterminals and its leaves include punctuation.',
    'An abstract syntax tree keeps the operations and operands needed for analysis. Parentheses need no separate node once the tree captures their grouping.',
    'For (a + b) * c, the root is multiplication, the left child is addition and the right child is c.'
  ]],
  [3,2,2,'Attributes','What is a synthesized attribute?', ['A synthesized attribute is computed at a node from information such as the attributes of its children. An expression value computed from two operand values is an example.']],
  [4,8,1,'Runtime storage','Explain activation records and recursive calls.',[
    'An activation record stores the state needed by one invocation of a procedure. Typical fields include arguments, a return address, saved registers, local variables and temporaries.',
    'In a stack-based implementation, each recursive call receives its own frame. Earlier calls retain their local values while later calls execute.',
    'For factorial(3), the pending calls for 3 and 2 wait while factorial(1) returns 1. The calls then return 2 and 6. Each return restores the caller state and releases the current frame.'
  ]],
  [4,8,3,'Storage allocation','Compare static, stack and heap storage.',[
    'Static objects have storage for the program lifetime. Global variables commonly use this strategy.',
    'Stack allocation suits nested procedure calls. Returning from a procedure releases its frame. References to its expired local storage must not be used.',
    'Heap objects support lifetimes independent of the creating call. Their storage is reclaimed explicitly or through automatic memory management.'
  ]],
  [4,2,2,'Scope','What is lexical scope?', ['Lexical scope determines which declaration a name refers to from the nesting of source-code blocks. An inner declaration can shadow an outer declaration.']],
  [5,8,1,'Optimization','Explain common subexpression elimination with an example.',[
    'A common subexpression repeats a calculation whose operands have the same values. The compiler can reuse a previously computed result when it is available on every incoming path.',
    'In the example, the second a + b can reuse t1 if neither input has changed and evaluating the expression again has no observable side effects.',
    'A store through an alias or a call that changes an operand can invalidate this reuse. A cost check also matters because keeping an extra value live can increase register pressure.'
  ],'Before             After\nt1 = a + b         t1 = a + b\nx = t1 * c         x = t1 * c\nt2 = a + b         y = t1 - d\ny = t2 - d'],
  [5,8,3,'Basic blocks','Explain how to partition code into basic blocks.',[
    'A basic block is a maximal straight-line sequence with entry at the first instruction and branching only at the end.',
    'Mark the first instruction, each jump target and the instruction immediately following each branch as leaders when present.',
    'Start a block at each leader and stop before the next. Connect blocks according to their branch targets and possible fall-through paths.'
  ]],
  [5,2,2,'Dead code','When is an assignment dead?', ['An assignment is dead when its result cannot be used before it is overwritten or execution ends. Removing it must also preserve any observable side effects.']]
]
export function makeBank(rows) {
  return rows.map(([module,marks,priority,topic,text,answer,example],i)=>({
    id: 'q'+(i+1), number:i+1, module, marks, priority, topic, text, answer, example,
    important: priority <= 2
  }))
}
export function ordered(rows,exam,order) {
  const list=rows.filter(q=>!exam || q.important)
  if(exam) return list.sort((a,b)=>b.marks-a.marks || a.module-b.module || a.priority-b.priority)
  if(order==='priority') return list.sort((a,b)=>a.priority-b.priority || a.module-b.module)
  if(order==='topic') return list.sort((a,b)=>a.module-b.module || a.topic.localeCompare(b.topic))
  return list
}