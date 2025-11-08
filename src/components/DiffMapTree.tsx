import React from 'react';
import { Section, Node, ChangeType } from '../types/diffmap';
import { SectionSummary } from './SectionSummary';
import { SearchBar } from './SearchBar';

interface DiffMapTreeProps {
  sections: Section[];
  onNodeClick: (node: Node) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType?: ChangeType;
  onFilterChange: (type?: ChangeType) => void;
}

export const DiffMapTree: React.FC<DiffMapTreeProps> = ({
  sections,
  onNodeClick,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange
}) => {
  return (
    <div className="h-full flex flex-col bg-[#0d1117]">
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterType={filterType}
        onFilterChange={onFilterChange}
      />

      <div className="flex-1 overflow-y-auto p-4 bg-[#0d1117]">
        {sections.length === 0 ? (
          <div className="text-center text-[#8b949e] mt-12 bg-[#161b22] rounded-lg p-8 border border-dashed border-[#30363d]">
            <svg className="w-16 h-16 mx-auto text-[#484f58] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-base font-semibold text-[#c9d1d9]">No diff map data available</p>
            <p className="text-sm mt-2">Load a DiffMap JSON to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sections.map((section, index) => (
              <SectionSummary
                key={index}
                section={section}
                index={index}
                onNodeClick={onNodeClick}
                searchQuery={searchQuery}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
