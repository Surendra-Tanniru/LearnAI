export function generateSingleFileHTML(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Architecture Sandbox & Interactive Pipeline</title>
  <!-- Tailwind CSS via CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Prism.js Syntax Highlighting CDN -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-typescript.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-bash.min.js"></script>

  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              400: '#38bdf8',
              500: '#0284c7',
            }
          },
          animation: {
            'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            'flow-particle': 'flow 1.5s linear infinite',
          },
          keyframes: {
            flow: {
              '0%': { transform: 'translateX(-100%)', opacity: '0' },
              '50%': { opacity: '1' },
              '100%': { transform: 'translateX(100%)', opacity: '0' },
            }
          }
        }
      }
    }
  </script>
  <style>
    /* Custom Scrollbar */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #334155; border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: #475569; }
    .glow-step { box-shadow: 0 0 20px rgba(16, 185, 129, 0.5); border-color: #10b981 !important; background-color: rgba(16, 185, 129, 0.12) !important; }
  </style>
</head>
<body class="bg-slate-900 text-slate-100 font-sans antialiased min-h-screen flex flex-col overflow-hidden">

  <!-- Top Navigation Header -->
  <header class="h-14 border-b border-slate-700 bg-slate-900 px-4 flex items-center justify-between z-20 shrink-0">
    <div class="flex items-center gap-3">
      <div class="w-8 h-8 rounded-lg bg-sky-400 flex items-center justify-center font-bold text-slate-950 shadow-md shadow-sky-400/20">
        ⚡
      </div>
      <span class="font-bold text-slate-100 text-sm md:text-base tracking-tight">AI Architecture Sandbox</span>
      <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">Technical Blueprint</span>
    </div>

    <div class="flex items-center gap-3">
      <!-- Dark/Light Theme Toggle -->
      <button id="themeToggle" class="p-2 rounded-md bg-slate-800 border border-slate-700 text-sky-400 text-xs flex items-center gap-1.5 transition hover:bg-slate-700 cursor-pointer">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
        <span>Toggle Theme</span>
      </button>
    </div>
  </header>

  <!-- Main Split-Screen Container -->
  <main class="flex-1 flex flex-col md:flex-row overflow-hidden relative">

    <!-- LEFT PANEL: Documentation (40% width on desktop) -->
    <section class="w-full md:w-[40%] border-r border-slate-700 bg-slate-900 flex flex-col h-full overflow-y-auto">
      <div class="p-6 space-y-5" id="docContainer">

        <!-- Search Bar -->
        <div class="sticky top-0 z-10 bg-slate-900/90 backdrop-blur pb-2 pt-1 -mt-1">
          <div class="relative flex items-center">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input
              id="docSearchInput"
              type="text"
              oninput="filterDocumentation()"
              placeholder="Search documentation (e.g. vector, latency, formula)..."
              class="w-full pl-9 pr-8 py-2 rounded-lg text-xs font-medium bg-slate-800/90 border border-slate-700 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition"
            />
            <button
              id="clearSearchBtn"
              onclick="clearSearch()"
              class="hidden absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition"
              title="Clear search"
            >
              ✕
            </button>
          </div>
          <div id="searchMatchCount" class="mt-2 text-[11px] text-sky-400 font-semibold hidden px-1 flex items-center justify-between">
            <span id="matchText"></span>
            <button onclick="clearSearch()" class="underline text-slate-400 hover:text-slate-200 text-[10px]">Clear</button>
          </div>
        </div>

        <div>
          <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">Architecture Blueprint</span>
          <h1 class="text-2xl font-extrabold text-slate-100 mt-2 search-target">Retrieval-Augmented Generation (RAG)</h1>
          <p class="text-xs text-slate-400 mt-2 leading-relaxed search-target">
            RAG enhances LLM prompts by fetching external domain documents from a vector index prior to model generation, overcoming hallucinations and context limits.
          </p>
        </div>

        <!-- Analogy Box -->
        <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <div class="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            💡 Real-World Analogy
          </div>
          <p class="text-xs text-slate-300 leading-relaxed italic search-target">
            Think of an open-book exam: Instead of guessing facts purely from memory (standard LLM), an assistant skims 10,000 reference textbooks in 50ms, photocopies the top 3 relevant pages, and hands them to you right before you write your answer.
          </p>
        </div>

        <!-- Formula Card -->
        <div class="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
          <div class="text-xs font-bold text-emerald-400 uppercase tracking-wider search-target">Vector Similarity Formula</div>
          <div class="p-3 rounded-lg bg-slate-950 font-mono text-center text-xs text-emerald-400 overflow-x-auto border border-slate-800 search-target">
            CosineSimilarity(A, B) = (A · B) / (||A|| × ||B||)
          </div>
          <p class="text-xs text-slate-400 search-target">
            Measures the cosine of the angle between query embedding vector A and document vector B in 1536-dimensional latent space.
          </p>
        </div>

        <!-- Step Breakdown List -->
        <div class="space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-sky-400">Execution Pipeline Trace</h3>
          <div class="space-y-2 text-xs">
            <div id="docStep1" class="p-3 rounded-xl bg-slate-800 border border-slate-700 transition search-target">
              <span class="font-bold text-sky-400">1. User Query Input:</span> Raw prompt received from user client.
            </div>
            <div id="docStep2" class="p-3 rounded-xl bg-slate-800 border border-slate-700 transition search-target">
              <span class="font-bold text-sky-400">2. Text Embedder:</span> Converts query string to a 1536-dim vector embedding.
            </div>
            <div id="docStep3" class="p-3 rounded-xl bg-slate-800 border border-slate-700 transition search-target">
              <span class="font-bold text-sky-400">3. Vector DB Search:</span> Performs ANN vector similarity search on HNSW index.
            </div>
            <div id="docStep4" class="p-3 rounded-xl bg-slate-800 border border-slate-700 transition search-target">
              <span class="font-bold text-sky-400">4. LLM Generation:</span> Generates answer token sequence grounded in retrieved context.
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- RIGHT PANEL: Interactive Sandbox (60% width on desktop) -->
    <section class="w-full md:w-[60%] flex flex-col h-full bg-slate-900 overflow-hidden">

      <!-- Live Tabs Header -->
      <div class="border-b border-slate-700 bg-slate-900 px-4 flex items-center justify-between shrink-0 h-12">
        <div class="flex items-center gap-1 h-full">
          <button id="tabSim" onclick="switchTab('sim')" class="h-full px-3 text-xs font-bold border-b-2 border-sky-400 text-sky-400 transition flex items-center gap-1.5 cursor-pointer">
            Visual Pipeline Simulator
          </button>
          <button id="tabCode" onclick="switchTab('code')" class="h-full px-3 text-xs font-bold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition flex items-center gap-1.5 cursor-pointer">
            Code Implementation
          </button>
          <button id="tabQuiz" onclick="switchTab('quiz')" class="h-full px-3 text-xs font-bold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition flex items-center gap-1.5 cursor-pointer">
            Interactive Quiz
          </button>
        </div>

        <!-- Simulate Turn Action Button -->
        <button id="btnSimulateTurn" onclick="simulateTurn()" class="px-3 py-1.5 rounded-md bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold shadow-md shadow-sky-400/20 transition flex items-center gap-1.5 active:scale-95 cursor-pointer">
          SIMULATE TURN
        </button>
      </div>

      <!-- Tab Content 1: Visual Pipeline Simulator -->
      <div id="viewSim" class="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xs font-bold uppercase tracking-wider text-sky-400">Architecture Flowchart</h2>
            <p class="text-xs text-slate-400">Click "SIMULATE TURN" to watch data pass sequentially through each pipeline node.</p>
          </div>
          <div class="text-xs text-slate-400 font-mono" id="simStatus">Status: Ready</div>
        </div>

        <!-- CSS Flowchart Canvas Container -->
        <div class="p-6 rounded-xl bg-slate-800 border border-slate-700 flex flex-col md:flex-row items-center justify-between gap-3 relative overflow-hidden min-h-[160px]">
          
          <!-- Node 1: Input -->
          <div id="node1" class="flex-1 w-full p-4 rounded-xl bg-slate-900 border border-slate-700 transition-all duration-300 flex flex-col items-center text-center relative group">
            <div class="w-7 h-7 rounded-md bg-sky-500/20 text-sky-400 flex items-center justify-center mb-2 font-extrabold text-xs">1</div>
            <div class="text-xs font-bold text-slate-200">User Query</div>
            <div class="text-[10px] text-slate-400 mt-1">Prompt String</div>
          </div>

          <!-- Animated Arrow 1 -->
          <div class="w-full md:w-12 h-6 md:h-full flex items-center justify-center relative">
            <div id="arrow1" class="w-full h-0.5 bg-slate-700 relative overflow-hidden">
              <div class="particle absolute inset-0 bg-sky-400 opacity-0 transition-opacity"></div>
            </div>
          </div>

          <!-- Node 2: Embedding -->
          <div id="node2" class="flex-1 w-full p-4 rounded-xl bg-slate-900 border border-slate-700 transition-all duration-300 flex flex-col items-center text-center relative group">
            <div class="w-7 h-7 rounded-md bg-sky-500/20 text-sky-400 flex items-center justify-center mb-2 font-extrabold text-xs">2</div>
            <div class="text-xs font-bold text-slate-200">Text Embedder</div>
            <div class="text-[10px] text-slate-400 mt-1">1536-dim Vector</div>
          </div>

          <!-- Animated Arrow 2 -->
          <div class="w-full md:w-12 h-6 md:h-full flex items-center justify-center relative">
            <div id="arrow2" class="w-full h-0.5 bg-slate-700 relative overflow-hidden">
              <div class="particle absolute inset-0 bg-sky-400 opacity-0 transition-opacity"></div>
            </div>
          </div>

          <!-- Node 3: Vector DB -->
          <div id="node3" class="flex-1 w-full p-4 rounded-xl bg-slate-900 border border-slate-700 transition-all duration-300 flex flex-col items-center text-center relative group">
            <div class="w-7 h-7 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2 font-extrabold text-xs">3</div>
            <div class="text-xs font-bold text-slate-200">Vector Index</div>
            <div class="text-[10px] text-slate-400 mt-1">HNSW Cosine</div>
          </div>

          <!-- Animated Arrow 3 -->
          <div class="w-full md:w-12 h-6 md:h-full flex items-center justify-center relative">
            <div id="arrow3" class="w-full h-0.5 bg-slate-700 relative overflow-hidden">
              <div class="particle absolute inset-0 bg-sky-400 opacity-0 transition-opacity"></div>
            </div>
          </div>

          <!-- Node 4: LLM -->
          <div id="node4" class="flex-1 w-full p-4 rounded-xl bg-slate-900 border border-slate-700 transition-all duration-300 flex flex-col items-center text-center relative group">
            <div class="w-7 h-7 rounded-md bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2 font-extrabold text-xs">4</div>
            <div class="text-xs font-bold text-slate-200">LLM Generation</div>
            <div class="text-[10px] text-slate-400 mt-1">Grounded Output</div>
          </div>

        </div>

        <!-- Live Payload Log Console -->
        <div class="flex-1 p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-2 font-mono text-xs">
          <div class="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
            <span class="font-bold">Payload & Execution Inspector</span>
            <span class="text-[10px] text-emerald-400">● Live Terminal</span>
          </div>
          <div id="consoleLog" class="flex-1 overflow-y-auto space-y-2 text-slate-300 text-[11px] min-h-[140px]">
            <div class="text-slate-500">// Press "SIMULATE TURN" to start data transformation sequence...</div>
          </div>
        </div>
      </div>

      <!-- Tab Content 2: Code Implementation -->
      <div id="viewCode" class="flex-1 p-6 flex-col gap-4 hidden overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-bold uppercase tracking-wider text-sky-400">SDK Implementation Code</h2>
          <button onclick="copyCode()" class="px-3 py-1.5 rounded-md bg-sky-400 text-slate-950 text-xs font-bold transition hover:bg-sky-300 cursor-pointer">Copy Code</button>
        </div>
        <pre class="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed !m-0">
<code id="codeBlock" class="language-python">import os
import math
from typing import List, Dict
from google import genai
from google.genai import types

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# 1. Document Chunking with Overlap
def chunk_document(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    words = text.split()
    chunks, i = [], 0
    while i < len(words):
        chunks.append(" ".join(words[i : i + chunk_size]))
        i += chunk_size - overlap
    return chunks

# 2. Dense Vector Embeddings
def embed_text(text: str) -> List[float]:
    res = client.models.embed_content(model="text-embedding-004", contents=text)
    return res.embedding.values

# 3. Cosine Similarity & Vector Index Search
def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    dot = sum(a * b for a, b in zip(v1, v2))
    norm1 = math.sqrt(sum(a * a for a in v1))
    norm2 = math.sqrt(sum(b * b for b in v2))
    return dot / (norm1 * norm2) if norm1 and norm2 else 0.0

# 4. Grounded Prompt Assembly & Gemini Generation
def run_production_rag(user_query: str, retrieved_chunks: List[Dict]) -> str:
    context = "\n\n".join([f"Source [{c['id']}]: {c['text']}" for c in retrieved_chunks])
    prompt = f"System: Answer strictly using context below.\n\nContext:\n{context}\n\nQuestion: {user_query}"
    
    res = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.1)
    )
    return res.text</code>
        </pre>
      </div>

      <!-- Tab Content 3: Interactive Quiz -->
      <div id="viewQuiz" class="flex-1 p-6 flex-col gap-4 hidden overflow-y-auto">
        <h2 class="text-xs font-bold uppercase tracking-wider text-sky-400">Knowledge Check Quiz</h2>
        <div class="p-5 rounded-xl bg-slate-800 border border-slate-700 space-y-4">
          <p class="text-xs font-bold text-slate-200">Question: What primary issue in standalone LLM generation does RAG resolve?</p>
          <div class="space-y-2">
            <button onclick="answerQuiz(false, this)" class="w-full text-left p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:border-slate-500 transition cursor-pointer">
              A) High GPU compilation latency during initial training
            </button>
            <button onclick="answerQuiz(true, this)" class="w-full text-left p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:border-slate-500 transition cursor-pointer">
              B) Model hallucinations and missing proprietary domain context
            </button>
            <button onclick="answerQuiz(false, this)" class="w-full text-left p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:border-slate-500 transition cursor-pointer">
              C) Syntax errors in generated JSON arrays
            </button>
          </div>
          <div id="quizResult" class="text-xs font-semibold hidden p-3 rounded-lg"></div>
        </div>
      </div>

    </section>
  </main>

  <script>
    // Tab switching
    function switchTab(tab) {
      ['Sim', 'Code', 'Quiz'].forEach(t => {
        const btn = document.getElementById('tab' + t);
        const view = document.getElementById('view' + t);
        if (t.toLowerCase() === tab) {
          btn.className = 'h-full px-3 text-xs font-bold border-b-2 border-sky-400 text-sky-400 transition flex items-center gap-1.5 cursor-pointer';
          view.classList.remove('hidden');
          view.classList.add('flex');
          if (tab === 'code' && window.Prism) {
            Prism.highlightAll();
          }
        } else {
          btn.className = 'h-full px-3 text-xs font-bold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition flex items-center gap-1.5 cursor-pointer';
          view.classList.add('hidden');
          view.classList.remove('flex');
        }
      });
    }

    // Cache original documentation elements for search reset
    const originalDocs = [];
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('.search-target').forEach(el => {
        originalDocs.push({ el: el, html: el.innerHTML, text: el.innerText });
      });
      if (window.Prism) {
        Prism.highlightAll();
      }
    });

    function filterDocumentation() {
      const input = document.getElementById('docSearchInput');
      const clearBtn = document.getElementById('clearSearchBtn');
      const matchBox = document.getElementById('searchMatchCount');
      const matchText = document.getElementById('matchText');
      const query = input.value.trim();

      if (!query) {
        clearSearch();
        return;
      }

      clearBtn.classList.remove('hidden');
      matchBox.classList.remove('hidden');

      let totalMatches = 0;
      const cleanQuery = query.replace(/[.*+?^$\{}()|[\\]\\]/g, '\\\\$&');
      const regex = new RegExp('(' + cleanQuery + ')', 'gi');

      originalDocs.forEach(item => {
        const matches = item.text.match(regex);
        if (matches) {
          totalMatches += matches.length;
          const highlighted = item.html.replace(
            new RegExp('(?<!<[^>]*)((' + cleanQuery + '))', 'gi'),
            '<mark class="bg-amber-400/40 text-amber-200 font-bold px-0.5 rounded border border-amber-400/40">$1</mark>'
          );
          item.el.innerHTML = highlighted;
        } else {
          item.el.innerHTML = item.html;
        }
      });

      matchText.innerText = 'Found ' + totalMatches + ' ' + (totalMatches === 1 ? 'match' : 'matches') + ' for "' + query + '"';
    }

    function clearSearch() {
      const input = document.getElementById('docSearchInput');
      const clearBtn = document.getElementById('clearSearchBtn');
      const matchBox = document.getElementById('searchMatchCount');
      if (input) input.value = '';
      if (clearBtn) clearBtn.classList.add('hidden');
      if (matchBox) matchBox.classList.add('hidden');

      originalDocs.forEach(item => {
        item.el.innerHTML = item.html;
      });
    }

    // Interactive Simulation
    let isSimulating = false;
    async function simulateTurn() {
      if (isSimulating) return;
      isSimulating = true;
      
      const btn = document.getElementById('btnSimulateTurn');
      const status = document.getElementById('simStatus');
      const consoleLog = document.getElementById('consoleLog');
      
      btn.disabled = true;
      btn.classList.add('opacity-50');
      status.innerText = 'Status: Executing...';
      consoleLog.innerHTML = '';

      const steps = [
        { id: 'node1', arrow: 'arrow1', doc: 'docStep1', log: '[00:01.02] Node 1: Received user prompt "How do I configure OAuth in AI Studio?"' },
        { id: 'node2', arrow: 'arrow2', doc: 'docStep2', log: '[00:01.08] Node 2: Generated 1536-dim vector embedding via text-embedding-004' },
        { id: 'node3', arrow: 'arrow3', doc: 'docStep3', log: '[00:01.18] Node 3: Vector search retrieved top 3 chunks (Cosine Similarity = 0.892)' },
        { id: 'node4', arrow: null, doc: 'docStep4', log: '[00:01.42] Node 4: LLM completed generation in 240ms with grounded context.' }
      ];

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        
        // Highlight Node
        const el = document.getElementById(step.id);
        el.classList.add('glow-step');
        
        // Append Log
        const logItem = document.createElement('div');
        logItem.className = 'text-emerald-400 animate-pulse';
        logItem.innerText = step.log;
        consoleLog.appendChild(logItem);

        await new Promise(r => setTimeout(r, 600));
        logItem.classList.remove('animate-pulse');

        // Animate Arrow if exists
        if (step.arrow) {
          const arrowEl = document.getElementById(step.arrow);
          const particle = arrowEl.querySelector('.particle');
          particle.classList.remove('opacity-0');
          particle.classList.add('animate-flow-particle');
          await new Promise(r => setTimeout(r, 400));
          particle.classList.remove('animate-flow-particle');
          particle.classList.add('opacity-0');
        }

        // Reset Node Glow
        el.classList.remove('glow-step');
      }

      status.innerText = 'Status: Complete (240ms)';
      btn.disabled = false;
      btn.classList.remove('opacity-50');
      isSimulating = false;
    }

    function copyCode() {
      const code = document.getElementById('codeBlock').innerText;
      navigator.clipboard.writeText(code);
      alert('Code copied to clipboard!');
    }

    function answerQuiz(isCorrect, btn) {
      const result = document.getElementById('quizResult');
      result.classList.remove('hidden', 'bg-emerald-950', 'text-emerald-300', 'bg-rose-950', 'text-rose-300');
      if (isCorrect) {
        result.classList.add('bg-emerald-950', 'border', 'border-emerald-800', 'text-emerald-300');
        result.innerText = 'Correct! RAG grounds outputs in external documents to prevent hallucinations.';
      } else {
        result.classList.add('bg-rose-950', 'border', 'border-rose-800', 'text-rose-300');
        result.innerText = 'Incorrect. Try again!';
      }
    }

    // Dark/Light Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
    });
  </script>
</body>
</html>`;
}

