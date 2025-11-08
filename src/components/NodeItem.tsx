import React, { useState } from 'react';
import { Node, ChangeType } from '../types/diffmap';
import { getChangeTypeColor, getChangeTypeIcon } from '../utils/diffParser';

interface NodeItemProps {
  node: Node;
  level: number;
  onNodeClick: (node: Node) => void;
  searchQuery?: string;
  filterType?: ChangeType;
}

export const NodeItem: React.FC<NodeItemProps> = ({
  node,
  level,
  onNodeClick,
  searchQuery,
  filterType
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  // Helper function to check if node or any of its children match the filter
  const nodeMatchesFilter = (n: Node): boolean => {
    if (!filterType) return true;
    if (n.changeType === filterType) return true;
    if (n.children) {
      return n.children.some(child => nodeMatchesFilter(child));
    }
    return false;
  };

  // Don't render if this node and none of its children match the filter
  if (filterType && !nodeMatchesFilter(node)) {
    return null;
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleClick = () => {
    // Allow clicking on nodes with code_ptr to view diffs
    // Nodes without code_ptr are informational only
    if (node.code_ptr) {
      onNodeClick(node);
    }
  };

  const highlightText = (text: string) => {
    if (!searchQuery) return text;

    const parts = text.split(new RegExp(`(${searchQuery})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === searchQuery.toLowerCase()
        ? <mark key={i} className="bg-[#9e6a03] text-white px-1 rounded">{part}</mark>
        : part
    );
  };

  return (
    <div className="select-none">
      <div
        className={`
          group flex items-center py-2 px-3 rounded-lg transition-all duration-200
          ${node.code_ptr ? 'hover:bg-[#161b22] hover:shadow-sm cursor-pointer hover:translate-x-1' : 'cursor-default'}
          ${getChangeTypeColor(node.changeType)}
        `}
        style={{ paddingLeft: `${level * 20 + 8}px` }}
        onClick={handleClick}
      >
        {hasChildren && (
          <button
            onClick={handleToggle}
            className="mr-2 w-5 h-5 flex items-center justify-center hover:bg-[#30363d] rounded-md text-[#8b949e] hover:text-[#c9d1d9] text-xs transition-all"
          >
            <svg className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : 'rotate-0'}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        )}
        {!hasChildren && <span className="w-5 mr-2"></span>}

        <span className="mr-2.5 text-base flex-shrink-0">
          {getChangeTypeIcon(node.changeType)}
        </span>

        <span className={`text-sm flex-1 ${node.code_ptr ? 'font-mono font-semibold text-[#c9d1d9] group-hover:text-white' : 'font-normal text-[#8b949e]'}`}>
          {highlightText(node.text)}
        </span>

        {node.code_ptr && (
          <span className="ml-auto text-xs text-[#6e7681] group-hover:text-[#8b949e] font-mono bg-[#161b22] group-hover:bg-[#21262d] px-2.5 py-1 rounded-md border border-[#30363d] transition-all shadow-sm">
            :{node.code_ptr.line}
          </span>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="animate-fadeIn">
          {node.children!.map((child, index) => (
            <NodeItem
              key={index}
              node={child}
              level={level + 1}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
              filterType={filterType}
            />
          ))}
        </div>
      )}
    </div>
  );
};
