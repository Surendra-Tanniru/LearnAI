import React, { useState, useMemo } from 'react';
import { ArchitectureTopic, PipelineStep } from '../types';
import { BookOpen, Lightbulb, Calculator, CheckCircle2, Sliders, Info, ArrowRight, Search, X, AlertTriangle } from 'lucide-react';

interface LeftPanelProps {
  topic: ArchitectureTopic;
  darkMode: boolean;
  activeStepId: string | null;
  onSelectStep: (step: PipelineStep) => void;
  parameterValues: Record<string, number | string>;
  onParameterChange: (id: string, value: number) => void;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  topic,
  darkMode,
  activeStepId,
  onSelectStep,
  parameterValues,
  onParameterChange,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Helper to highlight matching text query case-insensitively
  const highlightText = (text: string, query: string) => {
    if (!query || !query.trim()) return text;
    const trimmed = query.trim();
    const regex = new RegExp(`(${trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      part.toLowerCase() === trimmed.toLowerCase() ? (
        <mark
          key={i}
          className="bg-amber-400/40 text-amber-200 dark:bg-amber-500/40 dark:text-amber-100 font-bold px-0.5 rounded border border-amber-400/40"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Calculate matching count
  const matchCount = useMemo(() => {
    if (!searchQuery.trim()) return 0;
    const q = searchQuery.trim().toLowerCase();
    let count = 0;

    const countMatchesInString = (str: string) => {
      if (!str) return 0;
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = str.match(regex);
      return matches ? matches.length : 0;
    };

    count += countMatchesInString(topic.title);
    count += countMatchesInString(topic.subtitle);
    count += countMatchesInString(topic.conceptMarkdown.overview);
    count += countMatchesInString(topic.conceptMarkdown.analogy);

    if (topic.conceptMarkdown.mathFormula) {
      count += countMatchesInString(topic.conceptMarkdown.mathFormula.title);
      count += countMatchesInString(topic.conceptMarkdown.mathFormula.formula);
      topic.conceptMarkdown.mathFormula.variables.forEach((v) => {
        count += countMatchesInString(v.symbol);
        count += countMatchesInString(v.meaning);
      });
    }

    topic.parameters.forEach((p) => {
      count += countMatchesInString(p.label);
      count += countMatchesInString(p.description);
    });

    topic.pipelineSteps.forEach((s) => {
      count += countMatchesInString(s.name);
      count += countMatchesInString(s.description);
    });

    topic.conceptMarkdown.keyTakeaways.forEach((t) => {
      count += countMatchesInString(t);
    });

    if (topic.conceptMarkdown.pitfallsAndMitigations) {
      topic.conceptMarkdown.pitfallsAndMitigations.forEach((p) => {
        count += countMatchesInString(p.pitfall);
        count += countMatchesInString(p.impact);
        count += countMatchesInString(p.mitigation);
      });
    }

    return count;
  }, [topic, searchQuery]);

  return (
    <section
      className={`w-full md:w-[40%] border-r flex flex-col h-full overflow-y-auto transition-colors ${
        darkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
      }`}
    >
      <div className="p-6 space-y-5">
        {/* Search Bar Container */}
        <div className="sticky top-0 z-10 bg-slate-900/90 dark:bg-slate-900/90 backdrop-blur pb-2 pt-1 -mt-1">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documentation (e.g. vector, latency, formula)..."
              className="w-full pl-9 pr-8 py-2 rounded-lg text-xs font-medium bg-slate-800/90 border border-slate-700 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchQuery.trim() !== '' && (
            <div className="mt-2 text-[11px] text-sky-400 font-semibold flex items-center justify-between px-1">
              <span>
                Found {matchCount} {matchCount === 1 ? 'match' : 'matches'} for "{searchQuery}"
              </span>
              <button
                onClick={() => setSearchQuery('')}
                className="underline text-slate-400 hover:text-slate-200 text-[10px] cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Header Badges & Subtitle */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
              {topic.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
              {topic.readTime}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            {highlightText(topic.title, searchQuery)}
          </h1>

          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            {highlightText(topic.subtitle, searchQuery)}
          </p>
        </div>

        {/* Concept Overview Markdown section */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <BookOpen className="w-4 h-4" />
            <span>Deep Architectural Overview</span>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed whitespace-pre-line">
            {highlightText(topic.conceptMarkdown.overview, searchQuery)}
          </div>
        </div>

        {/* Real-World Analogy Card */}
        <div className="p-4 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Lightbulb className="w-4 h-4" />
            <span>Intuitive Real-World Analogy</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
            {highlightText(topic.conceptMarkdown.analogy, searchQuery)}
          </p>
        </div>

        {/* Mathematical Formula Card */}
        {topic.conceptMarkdown.mathFormula && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Calculator className="w-4 h-4" />
                <span>{highlightText(topic.conceptMarkdown.mathFormula.title, searchQuery)}</span>
              </div>
            </div>

            {/* LaTeX Styled Rendered Math Equation */}
            <div className="p-3 rounded-lg bg-slate-950 text-emerald-400 font-mono text-center text-xs overflow-x-auto border border-slate-800 shadow-inner">
              {highlightText(topic.conceptMarkdown.mathFormula.formula, searchQuery)}
            </div>

            {/* Variable definitions */}
            <div className="space-y-1.5 pt-1">
              {topic.conceptMarkdown.mathFormula.variables.map((v, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px]">
                  <span className="font-mono font-bold text-sky-400 shrink-0">
                    {highlightText(v.symbol, searchQuery)}:
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {highlightText(v.meaning, searchQuery)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Parameter Tuning Sliders */}
        {topic.parameters.length > 0 && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                <Sliders className="w-4 h-4" />
                <span>Live Hyperparameters</span>
              </div>
            </div>

            <div className="space-y-3">
              {topic.parameters.map((param) => {
                const currentVal = parameterValues[param.id] ?? param.value;
                return (
                  <div key={param.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">
                        {highlightText(param.label, searchQuery)}
                      </label>
                      <span className="font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                        {currentVal} {param.unit || ''}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={param.min}
                      max={param.max}
                      step={param.step}
                      value={Number(currentVal)}
                      onChange={(e) => onParameterChange(param.id, parseFloat(e.target.value))}
                      className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                    />
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {highlightText(param.description, searchQuery)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step-by-Step Pipeline Trace Listing */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              Sequential Pipeline Nodes
            </h3>
            <span className="text-[10px] text-slate-400">Click node to inspect</span>
          </div>

          <div className="space-y-2">
            {topic.pipelineSteps.map((step, idx) => {
              const isActive = activeStepId === step.id;
              return (
                <div
                  key={step.id}
                  onClick={() => onSelectStep(step)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isActive
                      ? 'bg-sky-500/10 border-sky-400 shadow-md ring-1 ring-sky-400/40'
                      : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-sky-400 text-slate-950 font-extrabold'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold truncate ${
                          isActive
                            ? 'text-sky-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {highlightText(step.name, searchQuery)}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 ml-2">
                        {step.latencyMs}ms
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {highlightText(step.description, searchQuery)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Takeaways */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Key Engineering Takeaways</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {topic.conceptMarkdown.keyTakeaways.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ArrowRight className="w-3 h-3 text-sky-400 mt-0.5 shrink-0" />
                <span>{highlightText(item, searchQuery)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pitfalls & Mitigations Card */}
        {topic.conceptMarkdown.pitfallsAndMitigations && topic.conceptMarkdown.pitfallsAndMitigations.length > 0 && (
          <div className="p-4 rounded-xl bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 dark:border-rose-500/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span>Production Pitfalls & Architectural Mitigations</span>
            </div>
            <div className="space-y-3">
              {topic.conceptMarkdown.pitfallsAndMitigations.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-white dark:bg-slate-900/80 border border-rose-500/20 space-y-1.5 text-xs">
                  <div className="font-bold text-rose-600 dark:text-rose-400 flex items-center justify-between">
                    <span>{idx + 1}. {highlightText(item.pitfall, searchQuery)}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    <strong className="text-slate-700 dark:text-slate-300">Impact:</strong> {highlightText(item.impact, searchQuery)}
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-400 text-[11px] leading-relaxed bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                    <strong className="text-emerald-800 dark:text-emerald-300">Mitigation:</strong> {highlightText(item.mitigation, searchQuery)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
