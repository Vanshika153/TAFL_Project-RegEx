# 📘 Regular Expression Analyzer

### *(Theory of Automata & Formal Languages Project)*

---

## 🧠 Overview

It provides an interactive tool to:

* ✍️ Write regular expressions using an easy-to-use palette
* 🔤 Generate strings accepted by the given regular expression
* 🔍 Verify equivalence between two regular expressions

The system is built on formal automata concepts like **NFA, DFA, and state transitions**, ensuring correctness based on theoretical foundations.

---

## 🚀 Features

### 🎨 1. Regex Input Palette

* User-friendly interface to construct regular expressions
* Supports common operators:

  * Union (`|`)
  * Concatenation
  * Kleene Star (`*`)
  * Parentheses `()`

---

### 🔤 2. String Generation

* Generates valid strings accepted by the given regular expression
* Uses **NFA traversal with epsilon-closure**
* Ensures:

  * No duplicate strings
  * Controlled generation (length-limited)

---

### ⚖️ 3. Regex Equivalence Checker

* Compares two regular expressions to determine if they define the **same language**
* Internally:

  * Converts regex → NFA (Thompson Construction)
  * Converts NFA → DFA (Subset Construction)
  * Uses **product automaton BFS** for equivalence checking

---

## 🛠️ Tech Stack

* TypeScript / JavaScript
* Graph-based automata logic
* BFS & set-based state handling

---

## ⚠️ Limitations

* String generation is limited to avoid infinite outputs
* Input must be valid regular expressions