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
    <div className="p-4 bg-white border-b border-gray-200 space-y-3">
      <div className="relative">
        <input
          type="text"
          placeholder="Search nodes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <svg
          className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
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

      <div className="flex gap-2">
        <button
          onClick={() => onFilterChange(undefined)}
          className={`px-3 py-1 rounded text-sm ${
            !filterType
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.ADDED)}
          className={`px-3 py-1 rounded text-sm ${
            filterType === ChangeType.ADDED
              ? 'bg-green-500 text-white'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          + Added
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.MODIFIED)}
          className={`px-3 py-1 rounded text-sm ${
            filterType === ChangeType.MODIFIED
              ? 'bg-yellow-500 text-white'
              : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
          }`}
        >
          ~ Modified
        </button>
        <button
          onClick={() => onFilterChange(ChangeType.DELETED)}
          className={`px-3 py-1 rounded text-sm ${
            filterType === ChangeType.DELETED
              ? 'bg-red-500 text-white'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          }`}
        >
          - Deleted
        </button>
      </div>
    </div>
  );
};
