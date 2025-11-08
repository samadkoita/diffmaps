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
    <div className="h-full flex flex-col bg-white border-r border-gray-300">
      <div className="bg-gray-800 text-white px-4 py-3">
        <h2 className="text-lg font-semibold">DiffMap Explorer</h2>
      </div>

      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterType={filterType}
        onFilterChange={onFilterChange}
      />

      <div className="flex-1 overflow-y-auto p-4">
        {sections.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>No diff map data available</p>
            <p className="text-sm mt-2">Load a DiffMap JSON to get started</p>
          </div>
        ) : (
          sections.map((section, index) => (
            <SectionSummary
              key={index}
              section={section}
              index={index}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
            />
          ))
        )}
      </div>
    </div>
  );
};
