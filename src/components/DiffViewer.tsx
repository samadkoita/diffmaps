import React from 'react';
import { Node, ChangeType } from '../types/diffmap';

interface DiffViewerProps {
  selectedNode: Node | null;
  beforeContent: string;
  afterContent: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  selectedNode,
  beforeContent,
  afterContent
}) => {
  if (!selectedNode) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <svg
            className="mx-auto h-12 w-12 text-gray-400 mb-4"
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
          <p className="text-lg font-medium">Select a node to view diff</p>
          <p className="text-sm mt-2">Click on any node in the tree to see changes</p>
        </div>
      </div>
    );
  }

  const renderLineNumbers = (content: string) => {
    const lines = content.split('\n');
    return lines.map((_, index) => (
      <div key={index} className="text-gray-500 text-right pr-4 select-none">
        {index + 1}
      </div>
    ));
  };

  const renderContent = (content: string, type: 'before' | 'after') => {
    const lines = content.split('\n');
    const bgColor = type === 'before' ? 'bg-red-50' : 'bg-green-50';
    const highlightColor = type === 'before' ? 'bg-red-100' : 'bg-green-100';

    return lines.map((line, index) => {
      const isEmpty = line.trim() === '';
      const isChanged = !isEmpty && (
        (type === 'before' && selectedNode.changeType === ChangeType.DELETED) ||
        (type === 'after' && selectedNode.changeType === ChangeType.ADDED) ||
        selectedNode.changeType === ChangeType.MODIFIED
      );

      return (
        <div
          key={index}
          className={`px-4 font-mono text-sm whitespace-pre ${
            isChanged ? highlightColor : ''
          }`}
        >
          {line || ' '}
        </div>
      );
    });
  };

  const getChangeTypeLabel = () => {
    switch (selectedNode.changeType) {
      case ChangeType.ADDED:
        return { label: 'Added', color: 'bg-green-500' };
      case ChangeType.DELETED:
        return { label: 'Deleted', color: 'bg-red-500' };
      case ChangeType.MODIFIED:
        return { label: 'Modified', color: 'bg-yellow-500' };
      default:
        return { label: 'Unchanged', color: 'bg-gray-500' };
    }
  };

  const changeInfo = getChangeTypeLabel();

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="bg-gray-800 text-white px-4 py-3 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">{selectedNode.text}</h2>
            {selectedNode.code_ptr && (
              <p className="text-sm text-gray-300 mt-1">
                {selectedNode.code_ptr.file}:{selectedNode.code_ptr.line}
              </p>
            )}
          </div>
          <span className={`px-3 py-1 rounded text-sm font-medium text-white ${changeInfo.color}`}>
            {changeInfo.label}
          </span>
        </div>
      </div>

      {/* Diff Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Before (Left) */}
        <div className="flex-1 flex flex-col border-r border-gray-300">
          <div className="bg-red-100 px-4 py-2 border-b border-gray-300 font-semibold text-sm">
            Before
          </div>
          <div className="flex-1 overflow-auto">
            <div className="flex">
              <div className="bg-gray-100 sticky left-0">
                {renderLineNumbers(beforeContent)}
              </div>
              <div className="flex-1">
                {renderContent(beforeContent, 'before')}
              </div>
            </div>
          </div>
        </div>

        {/* After (Right) */}
        <div className="flex-1 flex flex-col">
          <div className="bg-green-100 px-4 py-2 border-b border-gray-300 font-semibold text-sm">
            After
          </div>
          <div className="flex-1 overflow-auto">
            <div className="flex">
              <div className="bg-gray-100 sticky left-0">
                {renderLineNumbers(afterContent)}
              </div>
              <div className="flex-1">
                {renderContent(afterContent, 'after')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
