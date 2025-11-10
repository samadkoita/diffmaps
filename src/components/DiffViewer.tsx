import React, { useEffect, useRef, useMemo } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export interface DiffLineInfo {
  type: 'added' | 'removed' | 'context' | 'info';
  oldLineNum?: number;
  newLineNum?: number;
  content: string;
}

interface DiffViewerProps {
  selectedPath: string | null;
  selectedLine: number | null;
  diffLines: DiffLineInfo[];
  availableFiles?: string[];
  onFileSelect?: (path: string) => void;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  selectedPath,
  selectedLine,
  diffLines,
  availableFiles = [],
  onFileSelect
}) => {
  const lineRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Detect language from file extension
  const language = useMemo(() => {
    if (!selectedPath) return 'text';
    const ext = selectedPath.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      'js': 'javascript',
      'jsx': 'jsx',
      'ts': 'typescript',
      'tsx': 'tsx',
      'py': 'python',
      'java': 'java',
      'c': 'c',
      'cpp': 'cpp',
      'cs': 'csharp',
      'go': 'go',
      'rs': 'rust',
      'rb': 'ruby',
      'php': 'php',
      'sql': 'sql',
      'sh': 'bash',
      'json': 'json',
      'yaml': 'yaml',
      'yml': 'yaml',
      'xml': 'xml',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'md': 'markdown',
    };
    return langMap[ext || ''] || 'text';
  }, [selectedPath]);

  // Scroll to selected line when it changes
  useEffect(() => {
    if (selectedLine !== null) {
      const lineElement = lineRefs.current.get(selectedLine);
      if (lineElement) {
        lineElement.scrollIntoView({
          behavior: 'auto',
          block: 'center'
        });
      }
    }
  }, [selectedLine]);

  if (!selectedPath) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1c2128]">
        <div className="text-center text-[#8b949e] max-w-md">
          <div className="bg-[#1c2128] p-8 rounded-lg border border-[#30363d]">
            <div className="bg-[#1f6feb]/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#1f6feb]/20">
              <svg
                className="w-10 h-10 text-[#58a6ff]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-lg font-semibold text-[#c9d1d9] mb-2">No File Selected</p>
            <p className="text-sm text-[#8b949e]">Click on any node with a file link in the tree to view its diff</p>
          </div>
        </div>
      </div>
    );
  }

  const getLineBackground = (line: DiffLineInfo, lineNum: number | undefined) => {
    // Check if this line should be highlighted
    const isHighlighted = selectedLine !== null && lineNum === selectedLine;

    if (isHighlighted) {
      return 'bg-yellow-200/20';
    }

    switch (line.type) {
      case 'added':
        return 'bg-[#238636]/10 hover:bg-[#238636]/20';
      case 'removed':
        return 'bg-[#da3633]/10 hover:bg-[#da3633]/20';
      case 'context':
        return 'hover:bg-[#1c2128]';
      case 'info':
        return 'bg-[#1f6feb]/10 border-y border-[#1f6feb]/20';
      default:
        return '';
    }
  };

  const getLinePrefix = (type: DiffLineInfo['type']) => {
    switch (type) {
      case 'added':
        return '+';
      case 'removed':
        return '-';
      case 'context':
        return ' ';
      default:
        return '';
    }
  };

  // Render syntax highlighted code
  const renderHighlightedCode = (content: string) => {
    if (!content || content.trim() === '') return ' ';

    try {
      return (
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: 0,
            background: 'transparent',
            fontSize: 'inherit',
            lineHeight: 'inherit',
          }}
          codeTagProps={{
            style: {
              background: 'transparent',
              fontFamily: 'inherit',
            }
          }}
          PreTag="span"
        >
          {content}
        </SyntaxHighlighter>
      );
    } catch {
      return content;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#1c2128]">
      {/* File Tabs Bar */}
      {availableFiles.length > 0 && (
        <div className="bg-[#161b22] border-b border-[#30363d] overflow-x-auto">
          <div className="flex items-center gap-0.5 px-1 py-1">
            {availableFiles.map((filePath) => {
              const fileName = filePath.split('/').pop() || filePath;
              const isSelected = selectedPath === filePath;

              return (
                <button
                  key={filePath}
                  onClick={() => onFileSelect?.(filePath)}
                  className={`
                    flex items-center gap-2 px-3 py-1.5 text-xs font-medium
                    transition-colors whitespace-nowrap
                    ${isSelected
                      ? 'bg-[#1c2128] text-[#c9d1d9] border-t-2 border-t-[#58a6ff]'
                      : 'bg-transparent text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#1c2128]/50'
                    }
                  `}
                  title={filePath}
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0113.25 16h-9.5A1.75 1.75 0 012 14.25V1.75zm1.75-.25a.25.25 0 00-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 00.25-.25V6h-2.75A1.75 1.75 0 019 4.25V1.5H3.75a.25.25 0 00-.25.25zM10.5 4.25c0 .138.112.25.25.25h2.688a.252.252 0 00-.011-.013l-2.914-2.914a.272.272 0 00-.013-.011V4.25z"/>
                  </svg>
                  {fileName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#1c2128] text-white px-6 py-4 border-b border-[#30363d]">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[#c9d1d9]">{selectedPath.split('/').pop()}</h2>
            <div className="flex items-center gap-2 mt-2">
              <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              <p className="text-sm text-[#8b949e] font-mono">
                {selectedPath}
                {selectedLine && <span className="text-[#6e7681] ml-2">Line {selectedLine}</span>}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Diff Content */}
      <div className="flex-1 overflow-auto bg-[#1c2128]">
        <div className="font-mono text-sm">
          {diffLines.map((line, index) => {
            // Determine which line number to use for highlighting (prefer newLineNum for added/context, oldLineNum for removed)
            const lineNumForHighlight = line.newLineNum || line.oldLineNum;
            const shouldSetRef = lineNumForHighlight !== undefined;

            return (
              <div
                key={index}
                ref={shouldSetRef && lineNumForHighlight ? (el) => {
                  if (el) {
                    lineRefs.current.set(lineNumForHighlight, el);
                  }
                } : undefined}
                className={`flex transition-colors ${getLineBackground(line, lineNumForHighlight)}`}
              >
                {/* Old Line Number */}
                <div className="w-12 text-right pr-2 text-[#6e7681] select-none bg-[#1c2128] border-r border-[#21262d] flex-shrink-0">
                  {line.type !== 'info' && line.type !== 'added' && line.oldLineNum ? (
                    <span className="w-full text-right inline-block">
                      {line.oldLineNum}
                    </span>
                  ) : (
                    <span className="opacity-30">·</span>
                  )}
                </div>

                {/* New Line Number */}
                <div className="w-12 text-right pr-2 text-[#6e7681] select-none bg-[#1c2128] border-r border-[#21262d] flex-shrink-0">
                  {line.type !== 'info' && line.type !== 'removed' && line.newLineNum ? (
                    <span className="w-full text-right inline-block">
                      {line.newLineNum}
                    </span>
                  ) : (
                    <span className="opacity-30">·</span>
                  )}
                </div>

                {/* Prefix */}
                <div className={`w-6 text-center flex-shrink-0 ${
                  line.type === 'added' ? 'text-[#3fb950] font-bold' :
                  line.type === 'removed' ? 'text-[#f85149] font-bold' :
                  'text-[#6e7681]'
                }`}>
                  {getLinePrefix(line.type)}
                </div>

                {/* Content */}
                <div className={`flex-1 px-2 py-0.5 ${
                  line.type === 'info' ? 'font-semibold text-[#58a6ff]' : ''
                }`}>
                  {line.type === 'info' ? line.content : renderHighlightedCode(line.content)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
