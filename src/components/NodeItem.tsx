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
        ? <mark key={i} className="bg-yellow-300">{part}</mark>
        : part
    );
  };

  return (
    <div className="select-none">
      <div
        className={`
          flex items-center py-2 px-3 rounded transition-all duration-150
          ${node.code_ptr ? 'hover:bg-gray-100 cursor-pointer hover:shadow-sm' : 'cursor-default'}
          ${getChangeTypeColor(node.changeType)}
        `}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={handleClick}
      >
        {hasChildren && (
          <button
            onClick={handleToggle}
            className="mr-1 w-4 h-4 flex items-center justify-center hover:bg-gray-200 rounded"
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        )}
        {!hasChildren && <span className="w-4 mr-1"></span>}

        <span className="mr-2 font-bold text-sm">
          {getChangeTypeIcon(node.changeType)}
        </span>

        <span className={`text-sm flex-1 ${node.code_ptr ? 'font-mono font-medium' : 'font-normal text-gray-700'}`}>
          {highlightText(node.text)}
        </span>

        {node.code_ptr && (
          <span className="ml-auto text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">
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
