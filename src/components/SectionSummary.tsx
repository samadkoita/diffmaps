import React, { useState } from 'react';
import { Section, ChangeType } from '../types/diffmap';
import { NodeItem } from './NodeItem';

interface SectionSummaryProps {
  section: Section;
  index: number;
  onNodeClick: (node: any) => void;
  searchQuery?: string;
  filterType?: ChangeType;
}

export const SectionSummary: React.FC<SectionSummaryProps> = ({
  section,
  index,
  onNodeClick,
  searchQuery,
  filterType
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="border border-[#30363d] rounded-xl overflow-hidden bg-gradient-to-br from-[#161b22] to-[#0d1117] hover:border-[#484f58] hover:shadow-lg transition-all duration-200">
      <div
        className="bg-gradient-to-r from-[#161b22] to-[#1c2128] px-5 py-4 cursor-pointer hover:from-[#1c2128] hover:to-[#21262d] transition-all flex items-center justify-between border-b border-[#30363d]/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4 flex-1">
          <div className={`transition-all duration-300 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}>
            <div className="p-1.5 bg-[#21262d] rounded-lg hover:bg-[#30363d] transition-colors">
              <svg className="w-3.5 h-3.5 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <h3 className="font-bold text-[#c9d1d9] text-sm flex items-center gap-2">
            <span className="bg-gradient-to-r from-[#1f6feb] to-[#1158c7] text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md">
              Section {index + 1}
            </span>
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isExpanded ? 'bg-[#3fb950]' : 'bg-[#6e7681]'} transition-colors`}></div>
        </div>
      </div>

      {isExpanded && (
        <div className="animate-fadeIn">
          <div className="px-5 py-4 bg-[#0d1117]/50 border-b border-[#30363d]/30 backdrop-blur-sm">
            <div className="flex gap-3 items-start">
              <div className="p-2 bg-[#1f6feb]/10 rounded-lg border border-[#1f6feb]/20 flex-shrink-0">
                <svg className="w-4 h-4 text-[#58a6ff]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm text-[#c9d1d9] leading-relaxed font-medium">
                  {section.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-b from-[#0d1117] to-[#0a0e13]">
            <NodeItem
              node={section.codemap}
              level={0}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
              filterType={filterType}
            />
          </div>
        </div>
      )}
    </div>
  );
};
