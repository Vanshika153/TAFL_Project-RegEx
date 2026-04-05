/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Moon, 
  Sun, 
  Play, 
  CheckCircle2, 
  XCircle, 
  Eraser, 
  History, 
  Info,
  ArrowRightLeft,
  Type,
  Binary
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { regexToNFA, generateStrings, areEquivalent } from './lib/regex-utils';

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [regex, setRegex] = useState('a(a|b)*b');
  const [regex2, setRegex2] = useState('aa*b|ab*b');
  const [generatedStrings, setGeneratedStrings] = useState<string[]>([]);
  const [equivalenceResult, setEquivalenceResult] = useState<{ equivalent: boolean; counterExample?: string } | null>(null);
  const [maxLength, setMaxLength] = useState(5);
  const [activeTab, setActiveTab] = useState<'generator' | 'equivalence'>('generator');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  const handleGenerate = () => {
    try {
      const nfa = regexToNFA(regex);
      const strings = generateStrings(nfa, maxLength);
      setGeneratedStrings(strings);
    } catch (error) {
      console.error(error);
      setGeneratedStrings(['Error: Invalid Regex']);
    }
  };

  const handleCheckEquivalence = () => {
    const result = areEquivalent(regex, regex2);
    setEquivalenceResult(result);
  };

  const palette = ['|', '*', '+', '?', '(', ')', 'ε', '∅', 'a', 'b', '0', '1'];

  const addToRegex = (char: string) => {
    if (activeTab === 'generator') {
      setRegex(prev => prev + char);
    } else {
      // Logic for which input to add to in equivalence tab could be more complex, 
      // but let's just add to the first one for simplicity or provide buttons near inputs.
      setRegex(prev => prev + char);
    }
  };

  return (
    <div className={`min-h-screen font-sans p-4 md:p-8 transition-colors duration-500 ${isDark ? 'bg-darkblue text-gold' : 'bg-gold-light text-darkblue'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className={`p-3 rounded-xl ${isDark ? 'bg-gold text-darkblue' : 'bg-darkblue text-gold'}`}>
              <Binary size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                RegEx
                <span className="flex flex-col text-[0.35em] leading-[1.1] uppercase tracking-tighter">
                  <span className="whitespace-nowrap">String Generator &</span>
                  <span className="whitespace-nowrap">Equivalence Checker</span>
                </span>
              </h1>
              <p className="text-sm opacity-70">Theory of Automata & Formal Languages</p>
            </div>
          </motion.div>

          <button 
            onClick={() => setIsDark(!isDark)}
            className={`p-3 rounded-full transition-all hover:scale-110 active:scale-95 ${isDark ? 'bg-gold text-darkblue' : 'bg-darkblue text-gold'}`}
          >
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </header>

        {/* Main Content */}
        <main>
          {/* Tabs */}
          <div className="flex gap-4 mb-8">
            <button 
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === 'generator' ? (isDark ? 'bg-gold text-darkblue' : 'bg-darkblue text-gold') : 'opacity-50 hover:opacity-100'}`}
            >
              <Type size={20} />
              String Generator
            </button>
            <button 
              onClick={() => setActiveTab('equivalence')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === 'equivalence' ? (isDark ? 'bg-gold text-darkblue' : 'bg-darkblue text-gold') : 'opacity-50 hover:opacity-100'}`}
            >
              <ArrowRightLeft size={20} />
              Equivalence Checker
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Input & Palette */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div 
                layout
                className={`p-6 rounded-2xl border-2 ${isDark ? 'border-gold/20 bg-darkblue/50' : 'border-darkblue/20 bg-white/20'} backdrop-blur-sm shadow-xl`}
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Play size={20} className="text-gold" />
                  Regular Expression Input
                </h2>
                
                <div className="space-y-4">
                  <div className="relative">
                    <input 
                      type="text"
                      value={regex}
                      onChange={(e) => setRegex(e.target.value)}
                      placeholder="Enter R.E. (e.g., a(a|b)*b)"
                      className={`w-full p-4 rounded-xl text-lg font-mono outline-none border-2 transition-all ${isDark ? 'bg-darkblue border-gold/30 focus:border-gold text-gold' : 'bg-white/50 border-darkblue/30 focus:border-darkblue text-darkblue'}`}
                    />
                    <button 
                      onClick={() => setRegex('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
                    >
                      <Eraser size={20} />
                    </button>
                  </div>

                  {activeTab === 'equivalence' && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex justify-center">
                        <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${isDark ? 'bg-gold/10 text-gold' : 'bg-darkblue/10 text-darkblue'}`}>
                          Compare With
                        </div>
                      </div>
                      <div className="relative">
                        <input 
                          type="text"
                          value={regex2}
                          onChange={(e) => setRegex2(e.target.value)}
                          placeholder="Enter second R.E."
                          className={`w-full p-4 rounded-xl text-lg font-mono outline-none border-2 transition-all ${isDark ? 'bg-darkblue border-gold/30 focus:border-gold text-gold' : 'bg-white/50 border-darkblue/30 focus:border-darkblue text-darkblue'}`}
                        />
                        <button 
                          onClick={() => setRegex2('')}
                          className="absolute right-4 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
                        >
                          <Eraser size={20} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Palette */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {palette.map(char => (
                      <button
                        key={char}
                        onClick={() => addToRegex(char)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono text-lg font-bold transition-all hover:scale-110 active:scale-90 ${isDark ? 'bg-gold/10 hover:bg-gold hover:text-darkblue border border-gold/30' : 'bg-darkblue/10 hover:bg-darkblue hover:text-gold border border-darkblue/30'}`}
                      >
                        {char}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-4 pt-4">
                    {activeTab === 'generator' ? (
                      <>
                        <div className="flex-1 flex items-center gap-3">
                          <span className="text-sm font-bold opacity-70">Max Length:</span>
                          <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            value={maxLength}
                            onChange={(e) => setMaxLength(parseInt(e.target.value))}
                            className="flex-1 accent-gold"
                          />
                          <span className="w-6 text-center font-bold">{maxLength}</span>
                        </div>
                        <button 
                          onClick={handleGenerate}
                          className={`px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all hover:translate-y-[-2px] active:translate-y-[1px] ${isDark ? 'bg-gold text-darkblue hover:bg-white' : 'bg-darkblue text-gold hover:bg-black'}`}
                        >
                          Generate
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={handleCheckEquivalence}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all hover:translate-y-[-2px] active:translate-y-[1px] ${isDark ? 'bg-gold text-darkblue hover:bg-white' : 'bg-darkblue text-gold hover:bg-black'}`}
                      >
                        Verify Equivalence
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Results Area */}
              <AnimatePresence mode="wait">
                {activeTab === 'generator' ? (
                  <motion.div 
                    key="gen-results"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-6 rounded-2xl border-2 ${isDark ? 'border-gold/20 bg-darkblue/30' : 'border-darkblue/20 bg-white/10'} backdrop-blur-sm`}
                  >
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <History size={20} className="text-gold" />
                      Generated Language Set L(R)
                    </h3>
                    
                    {generatedStrings.length > 0 ? (
                      <div className="flex flex-wrap gap-3">
                        {generatedStrings.map((str, i) => (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.02 }}
                            key={i}
                            className={`px-4 py-2 rounded-lg font-mono text-lg border ${isDark ? 'bg-gold/5 border-gold/20' : 'bg-darkblue/5 border-darkblue/20'}`}
                          >
                            {str}
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 opacity-50 italic">
                        Click generate to see the strings produced by your R.E.
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="eq-results"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-12 rounded-2xl border-2 flex flex-col items-center justify-center text-center ${isDark ? 'border-gold/20 bg-darkblue/30' : 'border-darkblue/20 bg-white/10'} backdrop-blur-sm`}
                  >
                    {equivalenceResult === null ? (
                      <div className="opacity-50 italic">
                        Enter two regular expressions and click verify to check if they define the same language.
                      </div>
                    ) : (
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="space-y-6"
                      >
                        <div className={`p-6 rounded-full inline-block ${equivalenceResult.equivalent ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                          {equivalenceResult.equivalent ? <CheckCircle2 size={64} /> : <XCircle size={64} />}
                        </div>
                        <h3 className="text-3xl font-bold">
                          {equivalenceResult.equivalent ? 'Equivalent' : 'Not Equivalent'}
                        </h3>
                        <p className="max-w-md mx-auto opacity-70">
                          {equivalenceResult.equivalent 
                            ? 'The two regular expressions generate exactly the same set of strings. Their minimized DFAs are isomorphic.' 
                            : 'The regular expressions define different languages. There is at least one string that is generated by one but not the other.'}
                        </p>
                        
                        {!equivalenceResult.equivalent && equivalenceResult.counterExample && (
                          <motion.div 
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className={`p-4 rounded-xl border-2 ${isDark ? 'bg-gold/10 border-gold/30' : 'bg-darkblue/10 border-darkblue/30'}`}
                          >
                            <div className="text-xs font-bold uppercase tracking-widest mb-2 opacity-60">Counter-Example Found</div>
                            <div className="text-2xl font-mono font-bold">
                              {equivalenceResult.counterExample}
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Column: Info & Rules */}
            <div className="space-y-6">
              <div className={`p-6 rounded-2xl border-2 ${isDark ? 'border-gold/20 bg-gold/5' : 'border-darkblue/20 bg-darkblue/5'}`}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Info size={18} />
                  Quick Reference
                </h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">R|S</span>
                    <span className="opacity-70">Union (R or S)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">RS</span>
                    <span className="opacity-70">Concatenation</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">R*</span>
                    <span className="opacity-70">Kleene Star (0 or more)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">R+</span>
                    <span className="opacity-70">Kleene Plus (1 or more)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">R?</span>
                    <span className="opacity-70">Optional (0 or 1)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">ε</span>
                    <span className="opacity-70">Epsilon (Empty String)</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="font-mono font-bold">∅</span>
                    <span className="opacity-70">Empty Set</span>
                  </li>
                </ul>
              </div>

              <div className={`p-6 rounded-2xl border-2 ${isDark ? 'border-gold/20 bg-darkblue/30' : 'border-darkblue/20 bg-white/10'}`}>
                <h3 className="text-lg font-bold mb-4">Theory Behind</h3>
                <p className="text-xs leading-relaxed opacity-70">
                  This tool uses <strong>Thompson's Construction</strong> to convert your R.E. into a Non-deterministic Finite Automaton (NFA). 
                  For equivalence checking, it performs <strong>Subset Construction</strong> to convert NFAs to DFAs, followed by <strong>Hopcroft's Algorithm</strong> for minimization. 
                  Two R.E.s are equivalent if and only if their minimized DFAs are isomorphic.
                </p>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-20 py-8 border-t border-gold/10 text-center opacity-50 text-xs">
          <p>© 2026 RegEx • Theory of Automation & Formal Languages Project</p>
        </footer>
      </div>
    </div>
  );
}
