import React, { useState, useEffect } from 'react';
import { ARCHITECTURE_TOPICS } from './data/topics';
import { ArchitectureTopic, PipelineStep } from './types';
import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { generateSingleFileHTML } from './utils/singleFileExport';
import { Download, X, Copy, Check, Github, Terminal, Rocket } from 'lucide-react';

export default function App() {
  const [activeTopic, setActiveTopic] = useState<ArchitectureTopic>(ARCHITECTURE_TOPICS[0]);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [parameterValues, setParameterValues] = useState<Record<string, number | string>>({});
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showGithubPagesModal, setShowGithubPagesModal] = useState<boolean>(false);
  const [copiedModalCode, setCopiedModalCode] = useState<boolean>(false);
  const [copiedYmlCode, setCopiedYmlCode] = useState<boolean>(false);

  // Initialize parameters when topic changes
  useEffect(() => {
    const initialParams: Record<string, number | string> = {};
    activeTopic.parameters.forEach((p) => {
      initialParams[p.id] = p.value;
    });
    setParameterValues(initialParams);
    setActiveStepId(null);
    setIsSimulating(false);
  }, [activeTopic]);

  // Dark mode HTML class sync
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handler for sequential Simulate Turn execution
  const handleSimulateTurn = async () => {
    if (isSimulating) return;
    setIsSimulating(true);

    const steps = activeTopic.pipelineSteps;
    for (let i = 0; i < steps.length; i++) {
      setActiveStepId(steps[i].id);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    // Finished simulation turn
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSimulating(false);
  };

  const handleParameterChange = (paramId: string, val: number) => {
    setParameterValues((prev) => ({ ...prev, [paramId]: val }));
  };

  const handleDownloadHTML = () => {
    const htmlContent = generateSingleFileHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTopic.id}-architecture-template.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyModalHTML = () => {
    const htmlContent = generateSingleFileHTML();
    navigator.clipboard.writeText(htmlContent);
    setCopiedModalCode(true);
    setTimeout(() => setCopiedModalCode(false), 2000);
  };

  return (
    <div className={`min-h-screen flex flex-col overflow-hidden ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {/* Header */}
      <Header
        topics={ARCHITECTURE_TOPICS}
        activeTopic={activeTopic}
        onSelectTopic={setActiveTopic}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onExportHTML={() => setShowExportModal(true)}
        onShowGithubPagesModal={() => setShowGithubPagesModal(true)}
        onSimulateTurn={handleSimulateTurn}
        isSimulating={isSimulating}
      />

      {/* Main Split-Screen Container (40% Left, 60% Right) */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <LeftPanel
          topic={activeTopic}
          darkMode={darkMode}
          activeStepId={activeStepId}
          onSelectStep={(step: PipelineStep) => setActiveStepId(step.id)}
          parameterValues={parameterValues}
          onParameterChange={handleParameterChange}
        />

        <RightPanel
          topic={activeTopic}
          darkMode={darkMode}
          activeStepId={activeStepId}
          setActiveStepId={setActiveStepId}
          isSimulating={isSimulating}
          setIsSimulating={setIsSimulating}
          onSimulateTurn={handleSimulateTurn}
          onExportHTML={() => setShowExportModal(true)}
          parameterValues={parameterValues}
        />
      </main>

      {/* Export HTML Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold">Self-Contained Single-File HTML Template</h3>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              This self-contained HTML file includes Tailwind CSS via CDN, CSS animated flowcharts, dark mode styles, and the interactive "Simulate Turn" data pipeline engine. You can open it directly in any browser without needing Node.js or build steps.
            </p>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-400 max-h-48 overflow-y-auto">
              <code>{generateSingleFileHTML()}</code>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleCopyModalHTML}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition"
              >
                {copiedModalCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedModalCode ? 'Copied HTML!' : 'Copy Code'}</span>
              </button>

              <button
                onClick={handleDownloadHTML}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
              >
                <Download className="w-4 h-4" />
                <span>Download .html File</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* GitHub Pages Deployment Modal */}
      {showGithubPagesModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Github className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold">Deploy to GitHub Pages</h3>
              </div>
              <button
                onClick={() => setShowGithubPagesModal(false)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Rocket className="w-4 h-4 text-emerald-400" />
                <span>Pre-Configured for 1-Click Deployment!</span>
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-400/90">
                This repository includes <code className="bg-emerald-950/60 px-1 py-0.5 rounded font-mono text-emerald-300">vite.config.ts (base: './')</code>, <code className="bg-emerald-950/60 px-1 py-0.5 rounded font-mono text-emerald-300">.github/workflows/deploy.yml</code>, and <code className="bg-emerald-950/60 px-1 py-0.5 rounded font-mono text-emerald-300">npm run deploy</code> script.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span>Method 1: Automatic GitHub Actions (Recommended)</span>
              </div>
              <ol className="list-decimal pl-5 space-y-1.5 text-slate-300 text-[11px]">
                <li>Export or push this repository to your GitHub account.</li>
                <li>In your GitHub repo, go to <strong>Settings → Pages</strong>.</li>
                <li>Under <strong>Source</strong>, select <strong>GitHub Actions</strong>.</li>
                <li>Every push to <code className="bg-slate-800 px-1 rounded text-sky-300">main</code> will automatically deploy your live site!</li>
              </ol>

              <div className="pt-2 font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span>Method 2: Manual CLI Deployment</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-sky-300 space-y-1">
                <div># 1. Install dependencies</div>
                <div className="text-emerald-400 font-semibold">npm install</div>
                <div># 2. Build & deploy directly to gh-pages branch</div>
                <div className="text-emerald-400 font-semibold">npm run deploy</div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>Included Workflow (<code className="text-emerald-400">.github/workflows/deploy.yml</code>):</span>
                <button
                  onClick={() => {
                    const yml = `name: Deploy to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

jobs:
  build-and-deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Build Web Application
        run: npm run build

      - name: Setup Pages
        uses: actions/configure-pages@v4

      - name: Upload Artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4`;
                    navigator.clipboard.writeText(yml);
                    setCopiedYmlCode(true);
                    setTimeout(() => setCopiedYmlCode(false), 2000);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-sky-400 font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  {copiedYmlCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedYmlCode ? 'Copied YAML!' : 'Copy Workflow'}</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowGithubPagesModal(false)}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition cursor-pointer"
              >
                Got It, Ready to Deploy!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
