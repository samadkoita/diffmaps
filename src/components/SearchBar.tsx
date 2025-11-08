import React from 'react';
import { ChangeType } from '../types/diffmap';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType?: ChangeType;
  onFilterChange: (type?: ChangeType) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange
}) => {
  return (
    <div className="p-4 bg-[#0d1117] border-b border-[#30363d] space-y-3">
      <div className="relative">
        <input
          type="text"
          placeholder="Search changes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-3 py-2 pl-9 bg-[#161b22] border border-[#30363d] rounded-md text-[#c9d1d9] text-sm placeholder-[#8b949e] focus:outline-none focus:ring-2 focus:ring-[#1f6feb] focus:border-[#1f6feb] transition-all"
        />
        <svg
          className="absolute left-3 top-2.5 h-4 w-4 text-[#8b949e]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => onFilterChange(undefined)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            !filterType
              ? 'bg-[#1f6feb] text-white'
              : 'bg-[#21262d] text-[#c9d1d9] hover:bg-[#30363d] border border-[#30363d]'
          }`}
        >
          All
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.ADDED)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            filterType === ChangeType.ADDED
              ? 'bg-[#238636] text-white'
              : 'bg-[#21262d] text-[#3fb950] hover:bg-[#30363d] border border-[#30363d]'
          }`}
        >
          + Added
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.MODIFIED)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            filterType === ChangeType.MODIFIED
              ? 'bg-[#9e6a03] text-white'
              : 'bg-[#21262d] text-[#d29922] hover:bg-[#30363d] border border-[#30363d]'
          }`}
        >
          ~ Modified
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.DELETED)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            filterType === ChangeType.DELETED
              ? 'bg-[#da3633] text-white'
              : 'bg-[#21262d] text-[#f85149] hover:bg-[#30363d] border border-[#30363d]'
          }`}
        >
          - Deleted
        </button>
      </div>
    </div>
  );
};
