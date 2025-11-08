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
    <div className="h-full flex flex-col bg-white">
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white px-5 py-4 shadow-md">
        <h2 className="text-lg font-bold tracking-wide flex items-center gap-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
          </svg>
          Change Explorer
        </h2>
      </div>

      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterType={filterType}
        onFilterChange={onFilterChange}
      />

      <div className="flex-1 overflow-y-auto p-5 bg-gray-50">
        {sections.length === 0 ? (
          <div className="text-center text-gray-500 mt-12 bg-white rounded-lg p-8 border-2 border-dashed border-gray-300">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-lg font-semibold">No diff map data available</p>
            <p className="text-sm mt-2">Load a DiffMap JSON to get started</p>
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
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
