import React, { useState, useEffect } from 'react';
import { ArchitectureTopic } from '../types';
import { Copy, Check, Code2, Download, FileCode } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';

interface CodeViewProps {
  topic: ArchitectureTopic;
  darkMode: boolean;
  onExportHTML: () => void;
}

export const CodeView: React.FC<CodeViewProps> = ({ topic, darkMode, onExportHTML }) => {
  const [selectedLang, setSelectedLang] = useState<'python' | 'typescript' | 'curl'>('python');
  const [copied, setCopied] = useState<boolean>(false);

  const activeSnippet =
    topic.codeSnippets.find((s) => s.language === selectedLang) || topic.codeSnippets[0];

  useEffect(() => {
    Prism.highlightAll();
  }, [activeSnippet, selectedLang]);

  const handleCopy = () => {
    if (activeSnippet) {
      navigator.clipboard.writeText(activeSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getLanguageClass = (lang: string) => {
    switch (lang) {
      case 'python':
        return 'language-python';
      case 'typescript':
        return 'language-typescript';
      case 'curl':
        return 'language-bash';
      default:
        return 'language-javascript';
    }
  };

  return (
    <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto">
      {/* Code Controls Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {(['python', 'typescript', 'curl'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLang(lang)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition cursor-pointer ${
                selectedLang === lang
                  ? 'bg-sky-400 text-slate-950 shadow-md shadow-sky-400/20'
                  : darkMode
                  ? 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Export Standalone HTML file */}
          <button
            onClick={onExportHTML}
            className="px-3 py-1.5 rounded-md bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 border border-sky-500/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HTML Template</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className={`px-3 py-1.5 rounded-md text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
              copied
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* Code Display Container */}
      <div className="flex-1 rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs overflow-x-auto shadow-inner leading-relaxed relative">
        <div className="absolute top-3 right-4 text-[10px] text-slate-500 font-sans uppercase font-bold tracking-wider z-10">
          {selectedLang.toUpperCase()} SDK Implementation
        </div>
        <pre className="pt-4 !bg-transparent !m-0 !p-0">
          <code className={getLanguageClass(selectedLang)}>
            {activeSnippet?.code}
          </code>
        </pre>
      </div>
    </div>
  );
};
