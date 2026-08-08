import React from 'react';
import { ArchitectureTopic } from '../types';
import { Sparkles, Moon, Sun, Layers, Play, RefreshCw, Code2, Github } from 'lucide-react';

interface HeaderProps {
  topics: ArchitectureTopic[];
  activeTopic: ArchitectureTopic;
  onSelectTopic: (topic: ArchitectureTopic) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onExportHTML: () => void;
  onShowGithubPagesModal: () => void;
  onSimulateTurn: () => void;
  isSimulating: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  topics,
  activeTopic,
  onSelectTopic,
  darkMode,
  onToggleDarkMode,
  onExportHTML,
  onShowGithubPagesModal,
  onSimulateTurn,
  isSimulating,
}) => {
  return (
    <header className={`h-14 border-b px-4 flex items-center justify-between z-20 shrink-0 transition-colors ${
      darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
    } backdrop-blur`}>
      {/* Brand & Topic Selector */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shadow-md shadow-sky-500/20 text-slate-950 font-bold shrink-0">
          <Sparkles className="w-4 h-4 fill-current text-slate-950" />
        </div>
        
        <div className="flex flex-col">
          <span className="font-bold text-xs md:text-sm tracking-tight leading-none flex items-center gap-2">
            AI Architecture Sandbox
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Technical Blueprint
            </span>
          </span>
        </div>

        {/* Topic Selector Dropdown */}
        <div className="ml-2 pl-3 border-l border-slate-700/60 flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          <select
            value={activeTopic.id}
            onChange={(e) => {
              const selected = topics.find((t) => t.id === e.target.value);
              if (selected) onSelectTopic(selected);
            }}
            className={`text-xs font-bold py-1 px-2.5 rounded-lg border outline-none cursor-pointer transition ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-sky-400'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-sky-500'
            }`}
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Controls & Actions */}
      <div className="flex items-center gap-2">
        {/* Simulate Turn Header Action */}
        <button
          onClick={onSimulateTurn}
          disabled={isSimulating}
          className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1.5 active:scale-95 ${
            isSimulating
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-md shadow-sky-400/20'
          }`}
          title="Run sequential animated data flow simulation"
        >
          {isSimulating ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{isSimulating ? 'SIMULATING...' : 'SIMULATE TURN'}</span>
        </button>

        {/* Export Standalone HTML */}
        <button
          onClick={onExportHTML}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition hidden md:flex items-center gap-1.5 ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-slate-600'
              : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
          }`}
          title="Export complete standalone single-file HTML"
        >
          <Code2 className="w-3.5 h-3.5 text-sky-400" />
          <span>Export HTML</span>
        </button>

        {/* GitHub Pages Deploy Guide Button */}
        <button
          onClick={onShowGithubPagesModal}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition flex items-center gap-1.5 ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-slate-600'
              : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
          }`}
          title="GitHub Pages Deployment Guide & Setup"
        >
          <Github className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">GitHub Pages</span>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={onToggleDarkMode}
          className={`p-2 rounded-md border transition ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-sky-400 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
          }`}
          title="Toggle Dark / Light Theme"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
