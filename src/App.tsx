import React, { useState, useEffect } from 'react';
import { ARCHITECTURE_TOPICS } from './data/topics';
import { ArchitectureTopic, PipelineStep } from './types';
import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { generateSingleFileHTML } from './utils/singleFileExport';
import { Download, X, Copy, Check } from 'lucide-react';

export default function App() {
  const [activeTopic, setActiveTopic] = useState<ArchitectureTopic>(ARCHITECTURE_TOPICS[0]);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [parameterValues, setParameterValues] = useState<Record<string, number | string>>({});
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [copiedModalCode, setCopiedModalCode] = useState<boolean>(false);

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
    </div>
  );
}
