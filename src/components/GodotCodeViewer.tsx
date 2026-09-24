import React, { useState } from 'react';
import { Copy, Check, Search, FileCode, ExternalLink } from 'lucide-react';

interface GodotCodeViewerProps {
  filename: string;
  code: string;
  language?: 'gdscript' | 'ini' | 'text';
  description?: string;
}

export const GodotCodeViewer: React.FC<GodotCodeViewerProps> = ({
  filename,
  code,
  language = 'gdscript',
  description,
}) => {
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split('\n');

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
      {/* Code Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span className="font-mono font-semibold text-slate-200">{filename}</span>
          <span className="text-slate-500 font-mono text-[11px]">
            ({lines.length} lines)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Code Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs pl-8 pr-3 py-1 rounded-md focus:outline-none focus:border-blue-500 transition-colors w-32 md:w-48"
            />
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors font-medium text-xs border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy GDScript</span>
              </>
            )}
          </button>
        </div>
      </div>

      {description && (
        <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
          {description}
        </div>
      )}

      {/* Code Body with Line Numbers */}
      <div className="overflow-x-auto max-h-[600px] font-mono text-xs leading-relaxed p-4 bg-slate-950 text-slate-300">
        <pre className="m-0">
          <code>
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const matchesSearch =
                searchTerm.trim() !== '' &&
                line.toLowerCase().includes(searchTerm.toLowerCase());

              // Basic custom syntax highlighting for GDScript / Godot ini
              let highlightedLine = line;

              return (
                <div
                  key={idx}
                  className={`flex gap-4 hover:bg-slate-900/80 px-2 py-0.5 rounded ${
                    matchesSearch ? 'bg-blue-950/80 border-l-2 border-blue-400' : ''
                  }`}
                >
                  <span className="select-none text-slate-600 text-right w-10 shrink-0 font-mono text-[11px]">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre overflow-x-visible">
                    {renderSyntaxHighlight(line)}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
};

// Lightweight client-side GDScript / INI code highlighter
function renderSyntaxHighlight(line: string) {
  if (line.trim().startsWith('#') || line.trim().startsWith(';')) {
    return <span className="text-slate-500 italic">{line}</span>;
  }

  // Keywords
  const keywords = [
    'class_name',
    'extends',
    'func',
    'var',
    'const',
    'signal',
    'enum',
    'match',
    'if',
    'else',
    'elif',
    'return',
    'for',
    'in',
    'while',
    'range',
    'and',
    'or',
    'not',
    '@onready',
    'true',
    'false',
    'null',
    'int',
    'float',
    'String',
    'Color',
    'Array',
    'Dictionary',
    'Vector2',
    'Rect2',
    'Node',
    'Control',
  ];

  // RegEx replacement approach for tokens
  // If string contains string literals
  if (line.includes('"') || line.includes("'")) {
    return <span className="text-emerald-300">{line}</span>;
  }

  if (line.includes('func ')) {
    const parts = line.split('func ');
    return (
      <>
        <span>{parts[0]}</span>
        <span className="text-purple-400 font-bold">func </span>
        <span className="text-blue-300 font-semibold">{parts[1]}</span>
      </>
    );
  }

  if (line.includes('class_name ') || line.includes('extends ')) {
    return <span className="text-amber-300 font-semibold">{line}</span>;
  }

  if (line.includes('signal ') || line.includes('enum ')) {
    return <span className="text-cyan-300 font-semibold">{line}</span>;
  }

  return <span>{line}</span>;
}
