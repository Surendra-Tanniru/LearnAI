import React, { useState } from 'react';
import { ArchitectureTopic, PipelineStep } from '../types';
import { PipelineSimulator } from './PipelineSimulator';
import { CodeView } from './CodeView';
import { QuizView } from './QuizView';
import { Play, Code2, HelpCircle } from 'lucide-react';

interface RightPanelProps {
  topic: ArchitectureTopic;
  darkMode: boolean;
  activeStepId: string | null;
  setActiveStepId: (id: string | null) => void;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  onSimulateTurn: () => void;
  onExportHTML: () => void;
  parameterValues: Record<string, number | string>;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  topic,
  darkMode,
  activeStepId,
  setActiveStepId,
  isSimulating,
  setIsSimulating,
  onSimulateTurn,
  onExportHTML,
  parameterValues,
}) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'quiz'>('simulator');

  return (
    <section className={`w-full md:w-[60%] flex flex-col h-full overflow-hidden ${
      darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Live Top Tabs Header Bar - Professional Polish Design */}
      <div className={`border-b px-4 flex items-center justify-between shrink-0 h-12 ${
        darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
      }`}>
        <div className="flex items-center gap-2 h-full">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`h-full px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'simulator'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Visual Pipeline Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`h-full px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'code'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code Implementation</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`h-full px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'quiz'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Interactive Quiz</span>
          </button>
        </div>
      </div>

      {/* Tab View Contents */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'simulator' && (
          <PipelineSimulator
            topic={topic}
            darkMode={darkMode}
            activeStepId={activeStepId}
            setActiveStepId={setActiveStepId}
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
            onSimulateTurn={onSimulateTurn}
            parameterValues={parameterValues}
          />
        )}

        {activeTab === 'code' && (
          <CodeView topic={topic} darkMode={darkMode} onExportHTML={onExportHTML} />
        )}

        {activeTab === 'quiz' && <QuizView topic={topic} darkMode={darkMode} />}
      </div>
    </section>
  );
};
