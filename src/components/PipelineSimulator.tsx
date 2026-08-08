import React, { useState, useEffect } from 'react';
import { ArchitectureTopic, PipelineStep, SimulationLog } from '../types';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Gauge,
  Terminal,
  Database,
  Cpu,
  MessageSquare,
  Sparkles,
  Send,
  Layers,
  Wrench,
  Brain,
  CheckCircle2,
  Sliders,
  Code,
  Maximize2
} from 'lucide-react';

interface PipelineSimulatorProps {
  topic: ArchitectureTopic;
  darkMode: boolean;
  activeStepId: string | null;
  setActiveStepId: (id: string | null) => void;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  onSimulateTurn: () => void;
  parameterValues: Record<string, number | string>;
}

export const PipelineSimulator: React.FC<PipelineSimulatorProps> = ({
  topic,
  darkMode,
  activeStepId,
  setActiveStepId,
  isSimulating,
  setIsSimulating,
  onSimulateTurn,
  parameterValues,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  const [selectedStepForInspector, setSelectedStepForInspector] = useState<PipelineStep | null>(
    topic.pipelineSteps[0] || null
  );
  const [simSpeed, setSimSpeed] = useState<number>(1);

  // Sync selected step when active topic changes
  useEffect(() => {
    setSelectedStepForInspector(topic.pipelineSteps[0] || null);
    setCurrentStepIndex(-1);
    setLogs([]);
  }, [topic]);

  // Icon mapping utility
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageSquare': return <MessageSquare className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      case 'Database': return <Database className="w-5 h-5" />;
      case 'Layers': return <Layers className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'Send': return <Send className="w-5 h-5" />;
      case 'Wrench': return <Wrench className="w-5 h-5" />;
      case 'Brain': return <Brain className="w-5 h-5" />;
      default: return <Sliders className="w-5 h-5" />;
    }
  };

  const steps = topic.pipelineSteps;

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 md:p-6 space-y-4">
      {/* Control Toolbar */}
      <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 flex-wrap ${
        darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2">
          {/* Main Simulate Turn Button */}
          <button
            onClick={onSimulateTurn}
            disabled={isSimulating}
            className={`px-4 py-2 rounded-md text-xs font-bold transition flex items-center gap-2 active:scale-95 shadow-md ${
              isSimulating
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-sky-400/20'
            }`}
          >
            {isSimulating ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isSimulating ? 'SIMULATING...' : 'SIMULATE TURN'}</span>
          </button>

          {/* Reset Flow */}
          <button
            onClick={() => {
              setIsSimulating(false);
              setActiveStepId(null);
              setCurrentStepIndex(-1);
            }}
            className={`px-3 py-2 rounded-md text-xs font-semibold border transition ${
              darkMode ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Reset
          </button>
        </div>

        {/* Speed Controls & Active Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Gauge className="w-3.5 h-3.5 text-sky-400" />
            <span>Speed:</span>
            {[0.5, 1, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => setSimSpeed(speed)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                  simSpeed === speed
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-700 text-[11px] font-mono">
            <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
            <span className="text-slate-300">
              {isSimulating ? 'Executing Data Stream' : 'Idle'}
            </span>
          </div>
        </div>
      </div>

      {/* Visual CSS Flowchart Container */}
      <div className={`p-6 rounded-xl border flex flex-col gap-6 overflow-x-auto relative ${
        darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
              CSS Data Flow Pipeline Chart
            </h3>
            <p className="text-[11px] text-slate-400">
              Click any node to inspect payload state & transformation formulas
            </p>
          </div>
        </div>

        {/* CSS Flowchart Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 relative py-2 min-w-[700px]">
          {steps.map((step, idx) => {
            const isActive = activeStepId === step.id;
            const isSelected = selectedStepForInspector?.id === step.id;

            return (
              <React.Fragment key={step.id}>
                {/* Node Card */}
                <div
                  onClick={() => setSelectedStepForInspector(step)}
                  className={`p-3.5 rounded-xl border-2 transition-all duration-300 cursor-pointer flex flex-col items-center text-center relative group ${
                    isActive
                      ? 'node-active border-emerald-500 bg-emerald-500/10 text-emerald-300 shadow-lg shadow-emerald-500/20 scale-105'
                      : isSelected
                      ? 'bg-slate-900 border-sky-400 text-slate-100 shadow-md'
                      : 'bg-slate-900/80 border-slate-700 hover:border-slate-500 text-slate-300'
                  }`}
                >
                  {/* Step Sequence Badge */}
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center font-extrabold text-xs mb-2 transition ${
                      isActive
                        ? 'bg-emerald-400 text-slate-950 font-extrabold shadow-lg shadow-emerald-400/50'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Icon */}
                  <div className={`mb-1.5 ${isActive ? 'text-emerald-400 animate-bounce' : 'text-sky-400'}`}>
                    {renderIcon(step.iconName)}
                  </div>

                  {/* Title & Description */}
                  <div className="text-xs font-bold leading-tight line-clamp-1">{step.name}</div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{step.category}</div>

                  {/* Active Pulse Glow Ring */}
                  {isActive && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Node Payload Inspector & Formula Card */}
      {selectedStepForInspector && (
        <div className={`p-4 rounded-xl border space-y-3 ${
          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-slate-200">
                Node Inspector: <span className="text-sky-400">{selectedStepForInspector.name}</span>
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
              Latency: {selectedStepForInspector.latencyMs}ms
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Input Payload */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Input Payload</span>
              <pre className="p-3 rounded-lg bg-slate-950 text-slate-300 font-mono text-[11px] overflow-x-auto border border-slate-800">
                {selectedStepForInspector.inputPayload}
              </pre>
            </div>

            {/* Output Payload */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-emerald-400">Output Payload</span>
              <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto border border-slate-800">
                {selectedStepForInspector.outputPayload}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Live Terminal / Execution Log Console */}
      <div className={`p-4 rounded-xl border min-h-[160px] flex flex-col font-mono text-xs ${
        darkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'
      }`}>
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-bold">Execution Stream Console</span>
          </div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Logs
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 text-[11px] text-slate-300">
          {activeStepId ? (
            <div className="text-emerald-400 animate-pulse flex items-center gap-2">
              <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>
              <span>Processing node: {steps.find((s) => s.id === activeStepId)?.name}...</span>
            </div>
          ) : (
            <div className="text-slate-500 italic">
              // Click "Simulate Turn" above to initiate execution flow...
            </div>
          )}

          {steps.map((step, idx) => {
            const isDone = activeStepId && steps.findIndex((s) => s.id === activeStepId) >= idx;
            if (!isDone) return null;
            return (
              <div key={step.id} className="text-slate-300 flex items-start gap-2">
                <span className="text-sky-400 font-bold">[Step {idx + 1}]</span>
                <span className="text-emerald-300">{step.name}:</span>
                <span className="text-slate-400">{step.description}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
