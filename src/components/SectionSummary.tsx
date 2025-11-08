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
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      <div
        className="bg-gradient-to-r from-slate-50 to-gray-50 px-5 py-4 cursor-pointer hover:from-slate-100 hover:to-gray-100 transition-colors flex items-center justify-between border-b border-gray-200"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}>
            <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="font-bold text-gray-800 text-base flex items-center gap-2">
            <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md text-sm font-semibold">
              Section {index + 1}
            </span>
          </h3>
        </div>
      </div>

      {isExpanded && (
        <div>
          <div className="px-5 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
            <div className="flex gap-2 items-start">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-gray-700 leading-relaxed">
                {section.summary}
              </p>
            </div>
          </div>

          <div className="p-3 bg-gray-50">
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
