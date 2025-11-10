import React, { useState } from 'react';
import { Trace } from '../types/diffmap';
import { TreeNode } from './TreeNode';
import { TraceGuide } from './TraceGuide';

interface TraceSummaryProps {
  trace: Trace;
  onNodeClick: (path: string, line: number) => void;
  searchQuery?: string;
}

export const TraceSummary: React.FC<TraceSummaryProps> = ({
  trace,
  onNodeClick,
  searchQuery
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="mb-2">
      <div
        className="px-3 py-1 cursor-pointer hover:bg-[#22272e] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="font-semibold text-[#c9d1d9] text-xs leading-tight">
          {trace.title}
        </h3>
      </div>

      {isExpanded && (
        <div>
          <div className="px-3 py-1 bg-[#1c2128]">
            <p className="text-[11px] text-[#8b949e] leading-snug mb-1">
              {trace.description}
            </p>
          </div>

          <div className="bg-[#1c2128]">
            {trace.parsedTree.map((rootNode, idx) => (
              <TreeNode
                key={idx}
                node={rootNode}
                level={0}
                locations={trace.locations}
                onNodeClick={onNodeClick}
                searchQuery={searchQuery}
              />
            ))}
          </div>

          {trace.traceGuide && (
            <TraceGuide guide={trace.traceGuide} description={trace.description} />
          )}
        </div>
      )}
    </div>
  );
};
