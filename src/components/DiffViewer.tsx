import React, { useState } from 'react';
import { Node, ChangeType } from '../types/diffmap';

interface DiffViewerProps {
  selectedNode: Node | null;
  beforeContent: string;
  afterContent: string;
}

interface DiffLine {
  type: 'added' | 'removed' | 'context' | 'info';
  oldLineNum?: number;
  newLineNum?: number;
  content: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  selectedNode,
  beforeContent,
  afterContent
}) => {
  const [copiedLine, setCopiedLine] = useState<number | null>(null);
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  // Handle copy file path
  const handleCopyPath = () => {
    if (selectedNode?.code_ptr) {
      navigator.clipboard.writeText(selectedNode.code_ptr.file).then(() => {
        setShowCopySuccess(true);
        setTimeout(() => setShowCopySuccess(false), 2000);
      });
    }
  };

  // Handle open in editor (placeholder)
  const handleOpenInEditor = () => {
    if (selectedNode?.code_ptr) {
      alert(`Opening ${selectedNode.code_ptr.file}:${selectedNode.code_ptr.line} in editor...\n\n(This would integrate with your IDE in a real implementation)`);
    }
  };

  if (!selectedNode) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-[#0d1117] to-[#0a0e13]">
        <div className="text-center text-[#8b949e] max-w-md">
          <div className="bg-gradient-to-br from-[#161b22] to-[#0d1117] p-12 rounded-2xl border border-[#30363d] shadow-2xl">
            <div className="relative">
              <div className="bg-gradient-to-br from-[#1f6feb] to-[#1158c7] w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg transform hover:scale-105 transition-transform">
                <svg
                  className="w-12 h-12 text-white"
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
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#238636] rounded-full flex items-center justify-center animate-pulse">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-xl font-bold text-[#c9d1d9] mb-3 tracking-tight">No File Selected</p>
            <p className="text-sm text-[#8b949e] leading-relaxed">Click on any node with a file reference in the tree view to see its code changes</p>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#6e7681]">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span>Tip: Use search to quickly find specific changes</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Generate unified diff
  const generateUnifiedDiff = (): DiffLine[] => {
    const beforeLines = beforeContent.split('\n');
    const afterLines = afterContent.split('\n');
    const diffLines: DiffLine[] = [];

    // Add file header
    if (selectedNode.code_ptr) {
      diffLines.push({
        type: 'info',
        content: `@@ ${selectedNode.code_ptr.file} @@`
      });
    }

    const changeType = selectedNode.changeType;

    if (changeType === ChangeType.ADDED) {
      // All lines are additions
      afterLines.forEach((line, index) => {
        diffLines.push({
          type: 'added',
          newLineNum: index + 1,
          content: line
        });
      });
    } else if (changeType === ChangeType.DELETED) {
      // All lines are deletions
      beforeLines.forEach((line, index) => {
        diffLines.push({
          type: 'removed',
          oldLineNum: index + 1,
          content: line
        });
      });
    } else {
      // Modified - show context with changes
      const maxLines = Math.max(beforeLines.length, afterLines.length);
      let oldLineNum = 1;
      let newLineNum = 1;

      for (let i = 0; i < maxLines; i++) {
        const beforeLine = beforeLines[i];
        const afterLine = afterLines[i];

        if (beforeLine !== afterLine) {
          // Lines differ
          if (beforeLine !== undefined) {
            diffLines.push({
              type: 'removed',
              oldLineNum: oldLineNum++,
              content: beforeLine
            });
          }
          if (afterLine !== undefined) {
            diffLines.push({
              type: 'added',
              newLineNum: newLineNum++,
              content: afterLine
            });
          }
        } else {
          // Context line (unchanged)
          diffLines.push({
            type: 'context',
            oldLineNum: oldLineNum++,
            newLineNum: newLineNum++,
            content: beforeLine || ''
          });
        }
      }
    }

    return diffLines;
  };

  const unifiedDiff = generateUnifiedDiff();

  const handleLineClick = (line: DiffLine) => {
    if (!selectedNode.code_ptr) return;

    const lineNum = line.newLineNum || line.oldLineNum;
    if (!lineNum) return;

    const url = `${selectedNode.code_ptr.file}#L${lineNum}`;

    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLine(lineNum);
      setTimeout(() => setCopiedLine(null), 2000);
    });
  };

  const getChangeTypeLabel = () => {
    switch (selectedNode.changeType) {
      case ChangeType.ADDED:
        return { label: 'Added', color: 'bg-[#238636]' };
      case ChangeType.DELETED:
        return { label: 'Deleted', color: 'bg-[#da3633]' };
      case ChangeType.MODIFIED:
        return { label: 'Modified', color: 'bg-[#9e6a03]' };
      default:
        return { label: 'Unchanged', color: 'bg-[#6e7681]' };
    }
  };

  const changeInfo = getChangeTypeLabel();

  const getLineBackground = (type: DiffLine['type']) => {
    switch (type) {
      case 'added':
        return 'bg-[#238636]/10 hover:bg-[#238636]/20';
      case 'removed':
        return 'bg-[#da3633]/10 hover:bg-[#da3633]/20';
      case 'context':
        return 'hover:bg-[#161b22]';
      case 'info':
        return 'bg-[#1f6feb]/10 border-y border-[#1f6feb]/20';
      default:
        return '';
    }
  };

  const getLinePrefix = (type: DiffLine['type']) => {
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

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#0d1117] to-[#0a0e13]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#161b22] to-[#1c2128] text-white px-6 py-4 border-b border-[#30363d] shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-white tracking-tight">{selectedNode.text}</h2>
              <span className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white ${changeInfo.color} shadow-md`}>
                {changeInfo.label}
              </span>
            </div>
            {selectedNode.code_ptr && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
                  <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                  </svg>
                  <p className="text-sm text-[#c9d1d9] font-mono font-medium">
                    {selectedNode.code_ptr.file}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
                  <svg className="w-3.5 h-3.5 text-[#8b949e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  <span className="text-xs text-[#c9d1d9] font-mono">Line {selectedNode.code_ptr.line}</span>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleCopyPath}
              className="p-2 text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-lg transition-all" 
              title="Copy file path"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
            <button 
              onClick={handleOpenInEditor}
              className="p-2 text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-lg transition-all" 
              title="Open in editor"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Diff Content */}
      <div className="flex-1 overflow-auto bg-[#0d1117]">
        <div className="font-mono text-sm">
          {unifiedDiff.map((line, index) => (
            <div
              key={index}
              className={`flex transition-all duration-150 ${getLineBackground(line.type)}`}
            >
              {/* Old Line Number */}
              <div className="w-14 text-right pr-3 text-[#6e7681] select-none bg-[#0d1117] border-r border-[#21262d] flex-shrink-0">
                {line.type !== 'info' && line.type !== 'added' && line.oldLineNum ? (
                  <button
                    onClick={() => handleLineClick(line)}
                    className="hover:text-[#58a6ff] hover:underline w-full text-right transition-colors"
                    title="Click to copy line reference"
                  >
                    {line.oldLineNum}
                  </button>
                ) : (
                  <span className="opacity-20">·</span>
                )}
              </div>

              {/* New Line Number */}
              <div className="w-14 text-right pr-3 text-[#6e7681] select-none bg-[#0d1117] border-r border-[#21262d] flex-shrink-0">
                {line.type !== 'info' && line.type !== 'removed' && line.newLineNum ? (
                  <button
                    onClick={() => handleLineClick(line)}
                    className="hover:text-[#58a6ff] hover:underline w-full text-right transition-colors"
                    title="Click to copy line reference"
                  >
                    {line.newLineNum}
                  </button>
                ) : (
                  <span className="opacity-20">·</span>
                )}
              </div>

              {/* Prefix */}
              <div className={`w-8 text-center flex-shrink-0 font-bold ${
                line.type === 'added' ? 'text-[#3fb950]' :
                line.type === 'removed' ? 'text-[#f85149]' :
                'text-[#6e7681]'
              }`}>
                {getLinePrefix(line.type)}
              </div>

              {/* Content */}
              <div className={`flex-1 px-3 py-1 whitespace-pre ${
                line.type === 'info' ? 'font-bold text-[#58a6ff]' : 'text-[#c9d1d9]'
              }`}>
                {line.content || ' '}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Toast for copied line */}
      {copiedLine && (
        <div className="absolute bottom-6 right-6 bg-gradient-to-r from-[#238636] to-[#2ea043] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-[#3fb950] animate-slideIn">
          <div className="p-1.5 bg-white/20 rounded-lg">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold">Copied!</p>
            <p className="text-xs opacity-90">Line reference saved to clipboard</p>
          </div>
        </div>
      )}

      {/* Toast for copied file path */}
      {showCopySuccess && (
        <div className="absolute bottom-20 right-6 bg-gradient-to-r from-[#238636] to-[#2ea043] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-[#3fb950] animate-slideIn">
          <div className="p-1.5 bg-white/20 rounded-lg">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold">File Path Copied!</p>
            <p className="text-xs opacity-90">Path saved to clipboard</p>
          </div>
        </div>
      )}
    </div>
  );
};
