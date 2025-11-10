import React from 'react';
import { Trace } from '../types/diffmap';
import { TraceSummary } from './TraceSummary';
import { SearchBar } from './SearchBar';

interface DiffMapTreeProps {
  traces: Trace[];
  onNodeClick: (path: string, line: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  hideSearch?: boolean;
}

export const DiffMapTree: React.FC<DiffMapTreeProps> = ({
  traces,
  onNodeClick,
  searchQuery,
  onSearchChange,
  hideSearch = false
}) => {
  return (
    <div className="h-full flex flex-col bg-[#1c2128]">
      {!hideSearch && (
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />
      )}

      <div className="flex-1 overflow-y-auto px-2 py-3 bg-[#1c2128]">
        {traces.length === 0 ? (
          <div className="text-center text-[#8b949e] mt-12 bg-[#161b22] rounded-lg p-8 border border-dashed border-[#30363d]">
            <svg className="w-16 h-16 mx-auto text-[#484f58] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-base font-semibold text-[#c9d1d9]">No diff map data available</p>
            <p className="text-sm mt-2">Load a DiffMap JSON to get started</p>
          </div>
        ) : (
          <div>
            {traces.map((trace) => (
              <TraceSummary
                key={trace.id}
                trace={trace}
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
