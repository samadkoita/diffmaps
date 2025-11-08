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
    <div className="border border-[#30363d] rounded-lg overflow-hidden bg-[#161b22] hover:border-[#484f58] transition-colors">
      <div
        className="bg-[#161b22] px-4 py-3 cursor-pointer hover:bg-[#1c2128] transition-colors flex items-center justify-between border-b border-[#30363d]"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}>
            <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="font-semibold text-[#c9d1d9] text-sm flex items-center gap-2">
            <span className="bg-[#1f6feb]/10 text-[#58a6ff] px-2.5 py-1 rounded-md text-xs font-medium border border-[#1f6feb]/20">
              Section {index + 1}
            </span>
          </h3>
        </div>
      </div>

      {isExpanded && (
        <div>
          <div className="px-4 py-3 bg-[#0d1117] border-b border-[#30363d]">
            <div className="flex gap-2 items-start">
              <svg className="w-4 h-4 text-[#58a6ff] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-[#c9d1d9] leading-relaxed">
                {section.summary}
              </p>
            </div>
          </div>

          <div className="p-3 bg-[#0d1117]">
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
