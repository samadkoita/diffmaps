import React from 'react';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange
}) => {
  return (
    <div className="p-4 bg-[#0d1117] border-b border-[#30363d]">
      <div className="relative">
        <input
          type="text"
          placeholder="Search in traces..."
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
    </div>
  );
};
