import React, { useState } from 'react';
import { Section } from '../types/diffmap';
import { NodeItem } from './NodeItem';

interface SectionSummaryProps {
  section: Section;
  index: number;
  onNodeClick: (node: any) => void;
  searchQuery?: string;
}

export const SectionSummary: React.FC<SectionSummaryProps> = ({
  section,
  index,
  onNodeClick,
  searchQuery
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="mb-4 border border-gray-200 rounded-lg overflow-hidden">
      <div
        className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 flex items-center justify-between"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center">
          <span className="mr-2 font-bold text-lg">
            {isExpanded ? '▼' : '▶'}
          </span>
          <h3 className="font-semibold text-gray-800">
            Section {index + 1}
          </h3>
        </div>
      </div>

      {isExpanded && (
        <div>
          <div className="px-4 py-3 bg-blue-50 border-b border-gray-200">
            <p className="text-sm text-gray-700 leading-relaxed">
              {section.summary}
            </p>
          </div>

          <div className="p-2">
            <NodeItem
              node={section.codemap}
              level={0}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
            />
          </div>
        </div>
      )}
    </div>
  );
};
