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
    <div className="h-full flex flex-col bg-gradient-to-b from-[#0d1117] to-[#0a0e13]">
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterType={filterType}
        onFilterChange={onFilterChange}
      />

      <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-[#0d1117] to-[#0a0e13]">
        {sections.length === 0 ? (
          <div className="text-center text-[#8b949e] mt-16">
            <div className="bg-gradient-to-br from-[#161b22] to-[#0d1117] rounded-2xl p-12 border-2 border-dashed border-[#30363d] hover:border-[#484f58] transition-all">
              <div className="bg-gradient-to-br from-[#1f6feb] to-[#1158c7] w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-bold text-[#c9d1d9] mb-2">No diff map data available</p>
              <p className="text-sm text-[#8b949e] mb-6">Load a DiffMap JSON to get started</p>
              <button className="px-4 py-2 bg-gradient-to-r from-[#1f6feb] to-[#1158c7] hover:from-[#1158c7] hover:to-[#0d419d] text-white text-sm font-semibold rounded-lg transition-all shadow-md hover:shadow-lg flex items-center gap-2 mx-auto">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Upload DiffMap
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((section, index) => (
              <SectionSummary
                key={index}
                section={section}
                index={index}
                onNodeClick={onNodeClick}
                searchQuery={searchQuery}
                filterType={filterType}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
