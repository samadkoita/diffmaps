import React, { useState } from 'react';
import { Node } from '../types/diffmap';
import { getChangeTypeColor, getChangeTypeIcon } from '../utils/diffParser';

interface NodeItemProps {
  node: Node;
  level: number;
  onNodeClick: (node: Node) => void;
  searchQuery?: string;
}

export const NodeItem: React.FC<NodeItemProps> = ({
  node,
  level,
  onNodeClick,
  searchQuery
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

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
          flex items-center py-1.5 px-2 rounded-md transition-all duration-150
          ${node.code_ptr ? 'hover:bg-[#161b22] cursor-pointer' : 'cursor-default'}
          ${getChangeTypeColor(node.changeType)}
        `}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleClick}
      >
        {hasChildren && (
          <button
            onClick={handleToggle}
            className="mr-1.5 w-4 h-4 flex items-center justify-center hover:bg-[#30363d] rounded text-[#8b949e] text-xs"
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        )}
        {!hasChildren && <span className="w-4 mr-1.5"></span>}

        <span className="mr-2 text-sm">
          {getChangeTypeIcon(node.changeType)}
        </span>

        <span className={`text-sm flex-1 ${node.code_ptr ? 'font-mono font-medium text-[#c9d1d9]' : 'font-normal text-[#8b949e]'}`}>
          {highlightText(node.text)}
        </span>

        {node.code_ptr && (
          <span className="ml-auto text-xs text-[#8b949e] font-mono bg-[#0d1117] px-2 py-0.5 rounded border border-[#30363d]">
            :{node.code_ptr.line}
          </span>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div>
          {node.children!.map((child, index) => (
            <NodeItem
              key={index}
              node={child}
              level={level + 1}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
};
