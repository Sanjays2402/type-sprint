import { getQuoteWords } from './quotes.js';

export const easyWords = [
  "the", "be", "to", "of", "and", "a", "in", "it", "for", "not",
  "on", "with", "he", "as", "you", "do", "at", "but", "his", "by",
  "we", "say", "her", "she", "or", "an", "my", "one", "all", "if",
  "so", "up", "out", "who", "get", "go", "me", "can", "no", "him",
  "time", "has", "look", "two", "way", "day", "did", "see", "now",
  "old", "new", "use", "boy", "how", "its", "let", "put", "big",
  "too", "any", "run", "ask", "try", "end", "may", "own", "say",
  "she", "was", "are", "had", "hot", "oil", "sit", "set", "red",
  "eat", "cut", "top", "got", "mix", "ten", "box", "six", "yes",
  "few", "add", "age", "air", "arm", "art", "bag", "bar", "bed",
  "bit", "bus", "buy", "car", "cat", "cup", "cut", "dad", "dog",
  "ear", "egg", "eye", "far", "fat", "fit", "fly", "fun", "gap",
  "gas", "god", "gun", "hat", "hit", "ice", "job", "joy", "key",
  "kid", "law", "lay", "led", "leg", "lie", "lip", "log", "lot",
  "low", "map", "men", "mix", "mud", "net", "nor", "not", "nut",
  "odd", "oil", "our", "own", "pay", "per", "pie", "pin", "pop",
  "pot", "raw", "row", "rub", "sad", "sir", "sky", "son", "sum",
  "sun", "tea", "tie", "tip", "toe", "toy", "van", "via", "war",
  "wet", "win", "won", "yet", "zoo", "cap", "dig", "dot", "dry",
];

export const mediumWords = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "great", "between", "need", "large", "often", "hand", "high", "place", "hold", "free",
  "real", "life", "few", "north", "open", "seem", "together", "next", "white", "children",
  "begin", "got", "walk", "example", "ease", "paper", "group", "always", "music", "those",
  "both", "mark", "book", "letter", "until", "mile", "river", "car", "feet", "care",
  "second", "enough", "plain", "girl", "usual", "young", "ready", "above", "ever", "red",
  "list", "though", "feel", "talk", "bird", "soon", "body", "dog", "family", "direct",
  "leave", "song", "measure", "door", "product", "black", "short", "class", "wind",
  "question", "happen", "complete", "ship", "area", "half", "rock", "order", "fire",
  "problem", "piece", "told", "knew", "pass", "since", "top", "whole", "king", "space",
  "heard", "best", "hour", "better", "true", "during", "hundred", "remember", "step",
  "simple", "several", "toward", "against", "pattern", "center", "love", "person",
  "money", "serve", "appear", "road", "rule", "govern", "power", "town", "certain",
  "machine", "figure", "field", "correct", "beauty", "drive", "contain", "front",
  "teach", "final", "green", "quick", "develop", "ocean", "warm", "human", "history",
  "modern", "element", "student", "corner", "party", "supply", "provide", "agree",
  "capital", "danger", "process", "operate", "practice", "doctor", "protect", "locate",
  "character", "indicate", "village", "possible", "solution", "silver", "branch",
  "experience", "score", "condition", "special", "island", "wonder", "planet", "garden",
  "strange", "surprise", "quiet", "ancient", "stream", "spread", "energy", "believe",
  "consider", "suggest", "popular", "beautiful", "actually", "different", "describe",
  "position", "surface", "trouble", "industry", "weather", "finally", "language",
  "perform", "produce", "serious", "program", "require", "important", "continue",
  "thousand", "natural", "general", "present", "support", "control", "discover",
  "research", "already", "thought", "meaning", "kitchen", "connect", "outside",
  "brought", "company", "society", "through", "country", "between", "without", "another",
  "morning", "running", "looking", "growing", "sitting", "feeling", "writing",
  "perfect", "freedom", "balance", "digital", "network", "explore", "journey",
  "mystery", "silence", "chapter", "library", "victory", "courage", "passion",
  "imagine", "reflect", "embrace", "whisper", "thunder", "horizon", "cascade",
  "phoenix", "crystal", "elegant", "dynamic", "vibrant", "curious", "radical",
];

export const hardWords = [
  "acknowledge", "acquisition", "administrator", "algorithm", "alternative",
  "ambiguous", "anonymous", "approximately", "architecture", "asynchronous",
  "authentication", "bibliography", "bureaucracy", "catastrophe", "chronological",
  "collaborate", "comprehensive", "concatenate", "configuration", "consequences",
  "contemporary", "controversial", "cryptocurrency", "cybersecurity", "declaration",
  "demographics", "deprecated", "deterministic", "differentiate", "disadvantage",
  "discontinue", "efficiency", "electromagnetic", "encapsulation", "encyclopedia",
  "entrepreneur", "environment", "exaggeration", "extraordinary", "functionality",
  "fundamental", "hypothetical", "idiosyncratic", "implementation", "inappropriate",
  "infrastructure", "initialization", "instantaneous", "intermediate", "interpretation",
  "investigation", "jurisdiction", "juxtaposition", "knowledgeable", "legitimately",
  "manufacturing", "mathematical", "metaphorical", "microprocessor", "miscellaneous",
  "nevertheless", "nomenclature", "notification", "objectionable", "onomatopoeia",
  "optimization", "organizational", "overwhelmingly", "parallelism", "parliamentary",
  "pharmaceutical", "philosophical", "predominantly", "prerequisites", "procrastinate",
  "pronunciation", "psychologically", "qualification", "quintessential", "reconnaissance",
  "refrigerator", "rehabilitation", "representative", "responsibility", "revolutionary",
  "sophisticated", "specification", "straightforward", "subconsciously", "substantially",
  "sustainability", "synchronization", "telecommunications", "thermodynamics", "transformation",
  "transparency", "troubleshooting", "ubiquitous", "unacceptable", "unconventional",
  "understanding", "unfortunately", "unprecedented", "vulnerability", "weatherproof",
  "simultaneously", "perpendicular", "circumference", "consciousness", "deterioration",
  "distinguishable", "electromagnetic", "experimentation", "generalization", "heterogeneous",
  "idempotent", "polymorphism", "inheritance", "abstraction", "serialization",
  "deserialization", "middleware", "refactoring", "scalability", "throughput",
  "concurrency", "parallelism", "recursion", "memoization", "virtualization",
];

export const codeSnippets = [
  "function fibonacci(n) { return n <= 1 ? n : fibonacci(n - 1) + fibonacci(n - 2); }",
  "const sum = arr.reduce((acc, val) => acc + val, 0);",
  "for (let i = 0; i < arr.length; i++) { console.log(arr[i]); }",
  "const [state, setState] = useState(initialValue);",
  "export default function App() { return <div>Hello World</div>; }",
  "async function fetchData(url) { const res = await fetch(url); return res.json(); }",
  "const filtered = items.filter(item => item.active === true);",
  "class Node { constructor(val) { this.val = val; this.next = null; } }",
  "const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };",
  "if (err instanceof TypeError) { console.error('Type error:', err.message); }",
  "const map = new Map(); map.set('key', 'value'); map.get('key');",
  "try { JSON.parse(input); } catch (e) { return null; }",
  "const unique = [...new Set(array)];",
  "Object.keys(obj).forEach(key => { delete obj[key]; });",
  "const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);",
  "arr.sort((a, b) => a.localeCompare(b));",
  "const deep = JSON.parse(JSON.stringify(original));",
  "window.addEventListener('resize', () => { handleResize(); });",
  "Promise.all([p1, p2, p3]).then(([r1, r2, r3]) => { process(r1, r2, r3); });",
  "const proxy = new Proxy(target, { get: (obj, prop) => obj[prop] });",
  "import { useState, useEffect, useRef } from 'react';",
  "router.get('/api/users/:id', async (req, res) => { const user = await User.findById(req.params.id); });",
  "SELECT * FROM users WHERE age > 18 ORDER BY name ASC;",
  "git commit -m 'fix: resolve race condition in async handler'",
  "docker run -d -p 3000:3000 --name app my-image:latest",
  "def binary_search(arr, target): lo, hi = 0, len(arr) - 1",
  "const throttle = (fn, limit) => { let last = 0; return (...args) => { const now = Date.now(); if (now - last >= limit) { last = now; fn(...args); } }; };",
  "interface User { id: number; name: string; email: string; }",
  "const flatten = (arr) => arr.reduce((a, b) => a.concat(Array.isArray(b) ? flatten(b) : b), []);",
  "useEffect(() => { const sub = subscribe(handler); return () => sub.unsubscribe(); }, []);",
];

export function normalizeCount(count, fallback = 50) {
  const n = Math.floor(Number(count));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function generateWords(count = 50, difficulty = 'medium', textMode = 'words', rng = Math.random) {
  count = normalizeCount(count);
  if (textMode === 'quotes') {
    // Import handled at call site
    return [];
  }

  if (textMode === 'code') {
    return generateCodeWords(count);
  }

  let wordList;
  switch (difficulty) {
    case 'easy':
      wordList = easyWords;
      break;
    case 'hard':
      wordList = hardWords;
      break;
    case 'medium':
    default:
      wordList = mediumWords;
      break;
  }

  // The source lists contain a few duplicates, which would otherwise make
  // those words show up more often than the rest.
  const pool = [...new Set(wordList)];
  const result = [];
  for (let i = 0; i < count; i++) {
    let word = pool[Math.floor(rng() * pool.length)];
    // Never serve the same word twice in a row; it reads like a glitch and
    // inflates speed since the second one needs no reading.
    if (pool.length > 1) {
      while (word === result[result.length - 1]) {
        word = pool[Math.floor(rng() * pool.length)];
      }
    }
    result.push(word);
  }
  return result;
}

function generateCodeWords(targetCount) {
  targetCount = normalizeCount(targetCount);
  const result = [];
  const shuffled = [...codeSnippets].sort(() => Math.random() - 0.5);

  for (const snippet of shuffled) {
    const words = snippet.split(/\s+/);
    result.push(...words);
    if (result.length >= targetCount) break;
  }

  // If we need more, repeat
  while (result.length < targetCount) {
    const snippet = codeSnippets[Math.floor(Math.random() * codeSnippets.length)];
    result.push(...snippet.split(/\s+/));
  }

  return result.slice(0, normalizeCount(targetCount));
}

export function getWordCount(seconds) {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return 70;
  seconds = Math.min(s, 300);
  if (seconds <= 15) return 40;
  if (seconds <= 30) return 70;
  if (seconds <= 60) return 120;
  return Math.ceil(seconds * 2.2);
}

// A fast typist on easy words can finish the whole list before the clock
// runs out (40 short words is only about 128 wpm for 15 seconds), and then
// every keystroke was ignored. Top the list up instead of letting it end.
export function extendWords(existing, count = 50, difficulty = 'medium', textMode = 'words', rng = Math.random) {
  const result = [...(existing || [])];
  const wanted = result.length + normalizeCount(count);
  let guard = 0;
  while (result.length < wanted && guard++ < 20) {
    const chunk = textMode === 'quotes'
      ? getQuoteWords(wanted - result.length + 5)
      : generateWords(wanted - result.length + 5, difficulty, textMode, rng);
    for (const word of chunk) {
      if (result.length >= wanted) break;
      if (word && word !== result[result.length - 1]) result.push(word);
    }
  }
  return result;
}
