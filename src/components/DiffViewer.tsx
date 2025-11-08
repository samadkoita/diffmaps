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

  if (!selectedNode) {
    return (
      <div className="h-full flex items-center justify-center bg-[#0d1117]">
        <div className="text-center text-[#8b949e] max-w-md">
          <div className="bg-[#161b22] p-8 rounded-lg border border-[#30363d]">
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
    <div className="h-full flex flex-col bg-[#0d1117]">
      {/* Header */}
      <div className="bg-[#161b22] text-white px-6 py-4 border-b border-[#30363d]">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[#c9d1d9]">{selectedNode.text}</h2>
            {selectedNode.code_ptr && (
              <div className="flex items-center gap-2 mt-2">
                <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
                <p className="text-sm text-[#8b949e] font-mono">
                  {selectedNode.code_ptr.file}
                  <span className="text-[#6e7681] ml-2">Line {selectedNode.code_ptr.line}</span>
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 rounded-md text-xs font-semibold text-white ${changeInfo.color}`}>
              {changeInfo.label}
            </span>
          </div>
        </div>
      </div>

      {/* Unified Diff Content */}
      <div className="flex-1 overflow-auto bg-[#0d1117]">
        <div className="font-mono text-sm">
          {unifiedDiff.map((line, index) => (
            <div
              key={index}
              className={`flex transition-colors ${getLineBackground(line.type)}`}
            >
              {/* Old Line Number */}
              <div className="w-12 text-right pr-2 text-[#6e7681] select-none bg-[#0d1117] border-r border-[#21262d] flex-shrink-0">
                {line.type !== 'info' && line.type !== 'added' && line.oldLineNum ? (
                  <button
                    onClick={() => handleLineClick(line)}
                    className="hover:text-[#58a6ff] hover:underline w-full text-right"
                    title="Click to copy line reference"
                  >
                    {line.oldLineNum}
                  </button>
                ) : (
                  <span className="opacity-30">·</span>
                )}
              </div>

              {/* New Line Number */}
              <div className="w-12 text-right pr-2 text-[#6e7681] select-none bg-[#0d1117] border-r border-[#21262d] flex-shrink-0">
                {line.type !== 'info' && line.type !== 'removed' && line.newLineNum ? (
                  <button
                    onClick={() => handleLineClick(line)}
                    className="hover:text-[#58a6ff] hover:underline w-full text-right"
                    title="Click to copy line reference"
                  >
                    {line.newLineNum}
                  </button>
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
              <div className={`flex-1 px-2 py-0.5 whitespace-pre ${
                line.type === 'info' ? 'font-semibold text-[#58a6ff]' : 'text-[#c9d1d9]'
              }`}>
                {line.content || ' '}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Toast for copied line */}
      {copiedLine && (
        <div className="absolute bottom-4 right-4 bg-[#238636] text-white px-4 py-2 rounded-md shadow-lg flex items-center gap-2 border border-[#2ea043]">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium">Line reference copied!</span>
        </div>
      )}
    </div>
  );
};
