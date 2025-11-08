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
    <div className="p-5 bg-white border-b border-gray-200 space-y-4">
      <div className="relative">
        <input
          type="text"
          placeholder="Search changes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-4 py-3 pl-11 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
        />
        <svg
          className="absolute left-4 top-3.5 h-5 w-5 text-gray-400"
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
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            !filterType
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Changes
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.ADDED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            filterType === ChangeType.ADDED
              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
              : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
          }`}
        >
          + Added
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.MODIFIED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            filterType === ChangeType.MODIFIED
              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-md'
              : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200'
          }`}
        >
          ~ Modified
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.DELETED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            filterType === ChangeType.DELETED
              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md'
              : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
          }`}
        >
          - Deleted
        </button>
      </div>
    </div>
  );
};
