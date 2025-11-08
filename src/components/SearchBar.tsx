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
    <div className="p-5 bg-gradient-to-b from-[#0d1117] to-[#0a0e13] border-b border-[#30363d] space-y-4 shadow-lg">
      {/* Search Input */}
      <div className="relative group">
        <input
          type="text"
          placeholder="Search files, functions, or changes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-4 py-2.5 pl-11 bg-[#161b22] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder-[#6e7681] focus:outline-none focus:ring-2 focus:ring-[#1f6feb] focus:border-[#1f6feb] transition-all shadow-sm group-hover:border-[#484f58]"
        />
        <svg
          className="absolute left-4 top-3 h-5 w-5 text-[#6e7681] group-focus-within:text-[#58a6ff] transition-colors"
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
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-2.5 p-1 text-[#6e7681] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Filter Buttons */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">Filter by Type</label>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => onFilterChange(undefined)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              !filterType
                ? 'bg-gradient-to-r from-[#1f6feb] to-[#1158c7] text-white shadow-md scale-105'
                : 'bg-[#21262d] text-[#c9d1d9] hover:bg-[#30363d] border border-[#30363d] hover:border-[#484f58]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
            All Changes
          </button>
          <button
            onClick={() => onFilterChange(ChangeType.ADDED)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              filterType === ChangeType.ADDED
                ? 'bg-[#238636] text-white shadow-md scale-105'
                : 'bg-[#21262d] text-[#3fb950] hover:bg-[#238636]/20 border border-[#30363d] hover:border-[#238636]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Added
          </button>
          <button
            onClick={() => onFilterChange(ChangeType.MODIFIED)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              filterType === ChangeType.MODIFIED
                ? 'bg-[#9e6a03] text-white shadow-md scale-105'
                : 'bg-[#21262d] text-[#d29922] hover:bg-[#9e6a03]/20 border border-[#30363d] hover:border-[#9e6a03]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Modified
          </button>
          <button
            onClick={() => onFilterChange(ChangeType.DELETED)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              filterType === ChangeType.DELETED
                ? 'bg-[#da3633] text-white shadow-md scale-105'
                : 'bg-[#21262d] text-[#f85149] hover:bg-[#da3633]/20 border border-[#30363d] hover:border-[#da3633]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Deleted
          </button>
        </div>
      </div>
    </div>
  );
};
