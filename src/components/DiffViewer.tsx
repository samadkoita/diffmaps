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
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-slate-50">
        <div className="text-center text-gray-500 max-w-md">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
            <div className="bg-gradient-to-br from-blue-100 to-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-blue-600"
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
            <p className="text-xl font-bold text-gray-800 mb-2">No File Selected</p>
            <p className="text-sm text-gray-600">Click on any node with a file link in the tree to view its diff</p>
          </div>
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
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white px-6 py-4 border-b border-slate-600 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-xl font-bold tracking-tight">{selectedNode.text}</h2>
            {selectedNode.code_ptr && (
              <div className="flex items-center gap-2 mt-2">
                <svg className="w-4 h-4 text-slate-300" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
                <p className="text-sm text-slate-300 font-mono">
                  {selectedNode.code_ptr.file}
                  <span className="text-slate-400 ml-2">Line {selectedNode.code_ptr.line}</span>
                </p>
              </div>
            )}
          </div>
          <span className={`px-4 py-2 rounded-lg text-sm font-bold text-white shadow-lg ${changeInfo.color}`}>
            {changeInfo.label}
          </span>
        </div>
      </div>

      {/* Diff Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Before (Left) */}
        <div className="flex-1 flex flex-col border-r-2 border-gray-200">
          <div className="bg-gradient-to-r from-red-100 to-red-50 px-5 py-3 border-b-2 border-red-200 font-bold text-sm text-red-800 flex items-center gap-2 shadow-sm">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Before Changes
          </div>
          <div className="flex-1 overflow-auto bg-gray-50">
            <div className="flex">
              <div className="bg-gray-200 sticky left-0 border-r border-gray-300">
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
          <div className="bg-gradient-to-r from-green-100 to-green-50 px-5 py-3 border-b-2 border-green-200 font-bold text-sm text-green-800 flex items-center gap-2 shadow-sm">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            After Changes
          </div>
          <div className="flex-1 overflow-auto bg-gray-50">
            <div className="flex">
              <div className="bg-gray-200 sticky left-0 border-r border-gray-300">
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
