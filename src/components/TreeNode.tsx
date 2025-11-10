import React, { useState } from 'react';
import { ParsedTreeNode, Location } from '../types/diffmap';
import { parseFileReference } from '../utils/diffParser';

interface TreeNodeProps {
  node: ParsedTreeNode;
  level: number;
  locations: Location[];
  onNodeClick: (path: string, line: number) => void;
  searchQuery?: string;
}

export const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  level,
  locations,
  onNodeClick,
  searchQuery
}) => {
  const [isExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  const handleClick = (e: React.MouseEvent) => {
    if (node.reference) {
      e.preventDefault();
      const fileRef = parseFileReference(node.reference, locations);
      if (fileRef) {
        onNodeClick(fileRef.path, fileRef.line);
      }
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

  // Check if this node has a clickable reference
  const isClickable = node.reference !== null;

  // Find location for this node to show extra info
  const location = node.reference
    ? locations.find(loc => loc.id === node.reference)
    : null;

  return (
    <div className="select-none relative">
      {/* Tree guide line */}
      {level > 0 && (
        <div
          className="absolute top-0 bottom-0 w-px bg-[#21262d]"
          style={{ left: `${level * 20 - 8}px` }}
        />
      )}

      {location ? (
        // Location with subtle bounding box
        <div
          className="border border-[#30363d] rounded-sm mx-2 my-0.5 px-1.5 py-0.5 hover:bg-[#22272e] transition-colors cursor-pointer relative bg-[#21262d]"
          style={{ marginLeft: `${level * 20 + 8}px` }}
          onClick={handleClick}
        >
          {/* File reference in top right corner */}
          <div className="absolute top-1 right-2 text-[9px] text-[#6e7681] font-mono truncate max-w-[100px]">
            {location.path.split('/').pop()}
          </div>

          {/* Title and line number on same line */}
          <div className="text-[11px] text-[#c9d1d9] pr-16 truncate leading-tight">
            <span className="mr-2">{highlightText(location.title)}</span>
            <span className="text-[#8b949e] font-mono">{location.lineNumber}</span>
          </div>

          {/* Line content below */}
          {location.lineContent && (
            <div className="text-[10px] text-[#6e7681] font-mono truncate leading-tight mt-0.5">
              {location.lineContent}
            </div>
          )}
        </div>
      ) : (
        // Regular node without location
        <div
          className={`
            py-px px-2 transition-all duration-150
            ${isClickable ? 'hover:bg-[#22272e] cursor-pointer' : 'cursor-default'}
          `}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={handleClick}
        >
          <span className={`text-[11px] text-[#c9d1d9] truncate block leading-tight ${level === 0 ? 'font-semibold' : ''} ${isClickable ? 'border-b border-[#30363d] border-dotted inline-block' : ''}`}>
            {highlightText(node.text)}
          </span>
        </div>
      )}

      {hasChildren && isExpanded && (
        <div>
          {node.children!.map((child, index) => (
            <TreeNode
              key={index}
              node={child}
              level={level + 1}
              locations={locations}
              onNodeClick={onNodeClick}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
};
