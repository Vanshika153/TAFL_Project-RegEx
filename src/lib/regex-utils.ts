/**
 * Theory of Computation Utilities for Regular Expressions
 */

export type State = number;

export interface Transition {
  from: State;
  to: State;
  symbol: string | null; // null for epsilon
}

export class NFA {
  constructor(
    public startState: State,
    public acceptStates: Set<State>,
    public transitions: Transition[],
    public states: Set<State>
  ) {}
}

export class DFA {
  constructor(
    public startState: State,
    public acceptStates: Set<State>,
    public transitions: Map<State, Map<string, State>>,
    public states: Set<State>,
    public alphabet: Set<string>
  ) {}
}

/**
 * Parses a regular expression into an NFA using Thompson's construction.
 * Supported operators: |, *, +, ?, (), ε
 */
export function regexToNFA(regex: string): NFA {
  let stateCounter = 0;
  const nextState = () => stateCounter++;

  // Pre-process regex to add explicit concatenation dots
  // e.g., "ab" -> "a.b", "a(b)" -> "a.(b)", "(a)b" -> "(a).b", "a*" -> "a*", "a|b" -> "a|b"
  const processed = insertConcat(regex);
  const postfix = infixToPostfix(processed);

  const stack: NFA[] = [];

  for (const char of postfix) {
    if (char === 'ε') {
      const s = nextState();
      const e = nextState();
      stack.push(new NFA(s, new Set([e]), [{ from: s, to: e, symbol: null }], new Set([s, e])));
    } else if (char === '∅') {
      const s = nextState();
      const e = nextState();
      stack.push(new NFA(s, new Set([e]), [], new Set([s, e])));
    } else if (isLiteral(char)) {
      const s = nextState();
      const e = nextState();
      stack.push(new NFA(s, new Set([e]), [{ from: s, to: e, symbol: char }], new Set([s, e])));
    } else if (char === '|') {
      const n2 = stack.pop()!;
      const n1 = stack.pop()!;
      const s = nextState();
      const e = nextState();
      const transitions: Transition[] = [
        { from: s, to: n1.startState, symbol: null },
        { from: s, to: n2.startState, symbol: null },
        ...n1.transitions,
        ...n2.transitions,
      ];
      n1.acceptStates.forEach(as => transitions.push({ from: as, to: e, symbol: null }));
      n2.acceptStates.forEach(as => transitions.push({ from: as, to: e, symbol: null }));
      stack.push(new NFA(s, new Set([e]), transitions, new Set([s, e, ...n1.states, ...n2.states])));
    } else if (char === '.') {
      const n2 = stack.pop()!;
      const n1 = stack.pop()!;
      const transitions = [...n1.transitions, ...n2.transitions];
      n1.acceptStates.forEach(as => transitions.push({ from: as, to: n2.startState, symbol: null }));
      stack.push(new NFA(n1.startState, n2.acceptStates, transitions, new Set([...n1.states, ...n2.states])));
    } else if (char === '*') {
      const n = stack.pop()!;
      const s = nextState();
      const e = nextState();
      const transitions: Transition[] = [
        { from: s, to: n.startState, symbol: null },
        { from: s, to: e, symbol: null },
        ...n.transitions,
      ];
      n.acceptStates.forEach(as => {
        transitions.push({ from: as, to: n.startState, symbol: null });
        transitions.push({ from: as, to: e, symbol: null });
      });
      stack.push(new NFA(s, new Set([e]), transitions, new Set([s, e, ...n.states])));
    } else if (char === '+') {
      const n = stack.pop()!;
      const s = nextState();
      const e = nextState();
      const transitions: Transition[] = [
        { from: s, to: n.startState, symbol: null },
        ...n.transitions,
      ];
      n.acceptStates.forEach(as => {
        transitions.push({ from: as, to: n.startState, symbol: null });
        transitions.push({ from: as, to: e, symbol: null });
      });
      stack.push(new NFA(s, new Set([e]), transitions, new Set([s, e, ...n.states])));
    } else if (char === '?') {
      const n = stack.pop()!;
      const s = nextState();
      const e = nextState();
      const transitions: Transition[] = [
        { from: s, to: n.startState, symbol: null },
        { from: s, to: e, symbol: null },
        ...n.transitions,
      ];
      n.acceptStates.forEach(as => transitions.push({ from: as, to: e, symbol: null }));
      stack.push(new NFA(s, new Set([e]), transitions, new Set([s, e, ...n.states])));
    }
  }

  return stack[0];
}

function isLiteral(char: string) {
  return !['|', '*', '+', '?', '(', ')', '.', 'ε', '∅'].includes(char);
}

function insertConcat(regex: string): string {
  let result = '';
  for (let i = 0; i < regex.length; i++) {
    const c1 = regex[i];
    result += c1;
    if (i + 1 < regex.length) {
      const c2 = regex[i + 1];
      if (
        (isLiteral(c1) || c1 === ')' || c1 === '*' || c1 === '+' || c1 === '?' || c1 === 'ε') &&
        (isLiteral(c2) || c2 === '(' || c2 === 'ε')
      ) {
        result += '.';
      }
    }
  }
  return result;
}

function infixToPostfix(infix: string): string {
  const precedence: Record<string, number> = { '*': 3, '+': 3, '?': 3, '.': 2, '|': 1 };
  let postfix = '';
  const stack: string[] = [];

  for (const char of infix) {
    if (isLiteral(char) || char === 'ε') {
      postfix += char;
    } else if (char === '(') {
      stack.push(char);
    } else if (char === ')') {
      while (stack.length > 0 && stack[stack.length - 1] !== '(') {
        postfix += stack.pop();
      }
      stack.pop();
    } else {
      while (
        stack.length > 0 &&
        stack[stack.length - 1] !== '(' &&
        precedence[stack[stack.length - 1]] >= precedence[char]
      ) {
        postfix += stack.pop();
      }
      stack.push(char);
    }
  }

  while (stack.length > 0) {
    postfix += stack.pop();
  }

  return postfix;
}

/**
 * Converts NFA to DFA using subset construction.
 */
export function nfaToDFA(nfa: NFA): DFA {
  const alphabet = new Set<string>();
  nfa.transitions.forEach(t => {
    if (t.symbol !== null) alphabet.add(t.symbol);
  });

  const epsilonClosure = (states: Set<State>): Set<State> => {
    const closure = new Set(states);
    const stack = Array.from(states);
    while (stack.length > 0) {
      const s = stack.pop()!;
      nfa.transitions
        .filter(t => t.from === s && t.symbol === null)
        .forEach(t => {
          if (!closure.has(t.to)) {
            closure.add(t.to);
            stack.push(t.to);
          }
        });
    }
    return closure;
  };

  const move = (states: Set<State>, symbol: string): Set<State> => {
    const result = new Set<State>();
    states.forEach(s => {
      nfa.transitions
        .filter(t => t.from === s && t.symbol === symbol)
        .forEach(t => result.add(t.to));
    });
    return result;
  };

  const startClosure = epsilonClosure(new Set([nfa.startState]));
  const dfaStates: Set<State>[] = [startClosure];
  const dfaTransitions = new Map<State, Map<string, State>>();
  const dfaAcceptStates = new Set<State>();

  const stateToId = (s: Set<State>) => {
    const sorted = Array.from(s).sort((a, b) => a - b).join(',');
    return sorted;
  };

  const idToIdx = new Map<string, number>();
  idToIdx.set(stateToId(startClosure), 0);

  const queue = [0];
  while (queue.length > 0) {
    const uIdx = queue.shift()!;
    const uSet = dfaStates[uIdx];

    // Check if accept state
    if (Array.from(uSet).some(s => nfa.acceptStates.has(s))) {
      dfaAcceptStates.add(uIdx);
    }

    const transitions = new Map<string, State>();
    alphabet.forEach(symbol => {
      const vSet = epsilonClosure(move(uSet, symbol));
      if (vSet.size > 0) {
        const vId = stateToId(vSet);
        if (!idToIdx.has(vId)) {
          const vIdx = dfaStates.length;
          idToIdx.set(vId, vIdx);
          dfaStates.push(vSet);
          queue.push(vIdx);
        }
        transitions.set(symbol, idToIdx.get(vId)!);
      }
    });
    dfaTransitions.set(uIdx, transitions);
  }

  return new DFA(0, dfaAcceptStates, dfaTransitions, new Set(dfaStates.map((_, i) => i)), alphabet);
}

/**
 * Minimizes a DFA using Hopcroft's algorithm.
 */
export function minimizeDFA(dfa: DFA): DFA {
  const P: Set<State>[] = [];
  const nonAccept = new Set(Array.from(dfa.states).filter(s => !dfa.acceptStates.has(s)));
  if (nonAccept.size > 0) P.push(nonAccept);
  if (dfa.acceptStates.size > 0) P.push(new Set(dfa.acceptStates));

  const W: Set<State>[] = [new Set(dfa.acceptStates)];
  if (nonAccept.size > 0 && nonAccept.size < dfa.acceptStates.size) {
    W[0] = new Set(nonAccept);
  }

  while (W.length > 0) {
    const A = W.shift()!;
    dfa.alphabet.forEach(c => {
      const X = new Set<State>();
      dfa.states.forEach(s => {
        const target = dfa.transitions.get(s)?.get(c);
        if (target !== undefined && A.has(target)) {
          X.add(s);
        }
      });

      for (let i = 0; i < P.length; i++) {
        const Y = P[i];
        const intersect = new Set(Array.from(X).filter(s => Y.has(s)));
        const diff = new Set(Array.from(Y).filter(s => !X.has(s)));

        if (intersect.size > 0 && diff.size > 0) {
          P.splice(i, 1, intersect, diff);
          const wIdx = W.findIndex(s => s === Y);
          if (wIdx !== -1) {
            W.splice(wIdx, 1, intersect, diff);
          } else {
            if (intersect.size <= diff.size) W.push(intersect);
            else W.push(diff);
          }
          i++; // Skip the next one since we added two
        }
      }
    });
  }

  // Build new DFA from partitions
  const stateToPartition = new Map<State, number>();
  P.forEach((partition, idx) => {
    partition.forEach(s => stateToPartition.set(s, idx));
  });

  const newStart = stateToPartition.get(dfa.startState)!;
  const newAccept = new Set<State>();
  P.forEach((partition, idx) => {
    if (Array.from(partition).some(s => dfa.acceptStates.has(s))) {
      newAccept.add(idx);
    }
  });

  const newTransitions = new Map<State, Map<string, State>>();
  P.forEach((partition, idx) => {
    const representative = Array.from(partition)[0];
    const transitions = new Map<string, State>();
    dfa.alphabet.forEach(c => {
      const target = dfa.transitions.get(representative)?.get(c);
      if (target !== undefined) {
        transitions.set(c, stateToPartition.get(target)!);
      }
    });
    newTransitions.set(idx, transitions);
  });

  return new DFA(newStart, newAccept, newTransitions, new Set(P.map((_, i) => i)), dfa.alphabet);
}

/**
 * Checks if two regular expressions are equivalent.
 * Returns an object with the result and an optional counter-example.
 */
export function areEquivalent(re1: string, re2: string): { equivalent: boolean; counterExample?: string } {
  try {
    const nfa1 = regexToNFA(re1);
    const nfa2 = regexToNFA(re2);
    const dfa1 = nfaToDFA(nfa1);
    const dfa2 = nfaToDFA(nfa2);

    // Find counter-example using product construction BFS
    const queue: { s1: State; s2: State; path: string }[] = [{ s1: dfa1.startState, s2: dfa2.startState, path: '' }];
    const visited = new Set<string>();
    visited.add(`${dfa1.startState},${dfa2.startState}`);

    const alphabet = new Set([...dfa1.alphabet, ...dfa2.alphabet]);

    while (queue.length > 0) {
      const { s1, s2, path } = queue.shift()!;

      const isAccept1 = dfa1.acceptStates.has(s1);
      const isAccept2 = dfa2.acceptStates.has(s2);

      if (isAccept1 !== isAccept2) {
        return { equivalent: false, counterExample: path === '' ? 'ε' : path };
      }

      for (const symbol of alphabet) {
        const next1 = dfa1.transitions.get(s1)?.get(symbol);
        const next2 = dfa2.transitions.get(s2)?.get(symbol);

        // Handle cases where a transition might not exist (implicit dead state)
        // In our DFA implementation, if a transition doesn't exist, it's effectively a dead state.
        // We should treat undefined as a special "dead" state.
        const v1 = next1 !== undefined ? next1 : -1;
        const v2 = next2 !== undefined ? next2 : -1;

        const key = `${v1},${v2}`;
        if (!visited.has(key)) {
          visited.add(key);
          
          // We only continue if at least one state is not the dead state
          // or if we want to explore the dead state once.
          // Since we are looking for a difference in acceptance, and dead states are non-accepting,
          // we need to handle the case where one DFA goes to a dead state and the other doesn't.
          
          // Create a dummy "dead state" acceptance check
          const v1Accept = v1 === -1 ? false : dfa1.acceptStates.has(v1);
          const v2Accept = v2 === -1 ? false : dfa2.acceptStates.has(v2);
          
          if (v1Accept !== v2Accept) {
            return { equivalent: false, counterExample: path + symbol };
          }

          if (v1 !== -1 || v2 !== -1) {
            queue.push({ s1: v1, s2: v2, path: path + symbol });
          }
        }
      }
    }

    return { equivalent: true };
  } catch (e) {
    return { equivalent: false };
  }
}

/**
 * Generates strings from an NFA up to a certain length.
 */
export function generateStrings(nfa: NFA, maxLength: number = 5): string[] {
  const results = new Set<string>();
  const queue: { state: State; path: string }[] = [{ state: nfa.startState, path: '' }];
  
  // To handle epsilon closures correctly in string generation
  const epsilonClosure = (s: State): Set<State> => {
    const closure = new Set([s]);
    const stack = [s];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      nfa.transitions
        .filter(t => t.from === curr && t.symbol === null)
        .forEach(t => {
          if (!closure.has(t.to)) {
            closure.add(t.to);
            stack.push(t.to);
          }
        });
    }
    return closure;
  };

  const visited = new Set<string>();

  const q: { states: Set<State>; path: string }[] = [{ states: epsilonClosure(nfa.startState), path: '' }];

  while (q.length > 0) {
    const { states, path } = q.shift()!;

    if (Array.from(states).some(s => nfa.acceptStates.has(s))) {
      results.add(path === '' ? 'ε' : path);
    }

    if (path.length >= maxLength) continue;

    const alphabet = new Set<string>();
    nfa.transitions.forEach(t => {
      if (t.symbol !== null) alphabet.add(t.symbol);
    });

    alphabet.forEach(symbol => {
      const nextStates = new Set<State>();
      states.forEach(s => {
        nfa.transitions
          .filter(t => t.from === s && t.symbol === symbol)
          .forEach(t => {
            epsilonClosure(t.to).forEach(es => nextStates.add(es));
          });
      });

      if (nextStates.size > 0) {
        const nextPath = path + symbol;
        const stateKey = Array.from(nextStates).sort().join(',') + ':' + nextPath;
        if (!visited.has(stateKey)) {
          visited.add(stateKey);
          q.push({ states: nextStates, path: nextPath });
        }
      }
    });
  }

  return Array.from(results).sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    return a.localeCompare(b);
  });
}
