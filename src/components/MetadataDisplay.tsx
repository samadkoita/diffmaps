import React from 'react';
import { Metadata } from '../types/diffmap';

interface MetadataDisplayProps {
  metadata: Metadata;
  title: string;
  compact?: boolean;
}

export const MetadataDisplay: React.FC<MetadataDisplayProps> = ({ metadata, title, compact = false }) => {
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  const shortenCommit = (commit: string) => commit.substring(0, 7);

  if (compact) {
    // Compact view for extension
    return (
      <div className="bg-[#161b22] border-b border-[#30363d] px-3 py-2">
        <div className="flex flex-col gap-1.5">
          {/* Title with compact styling */}
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-[#58a6ff]" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M11.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.128a2.251 2.251 0 11-1.5 0V5.372a2.25 2.25 0 111.5 0v1.836A2.492 2.492 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25zM4.25 12a.75.75 0 100 1.5.75.75 0 000-1.5zM3.5 3.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0z"/>
            </svg>
            <h2 className="text-sm font-semibold text-[#c9d1d9] truncate flex-1">{title}</h2>
          </div>

          {/* Compact metadata */}
          <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[#8b949e]">Workspace:</span>
              <span className="text-[#58a6ff] font-mono text-xs truncate">{metadata.workspace_name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#8b949e]">Commits:</span>
              <code className="text-[#c9d1d9] bg-[#0d1117] px-1.5 py-0.5 rounded font-mono text-[10px]">
                {shortenCommit(metadata.base_commit)}
              </code>
              <span className="text-[#8b949e]">→</span>
              <code className="text-[#c9d1d9] bg-[#0d1117] px-1.5 py-0.5 rounded font-mono text-[10px]">
                {shortenCommit(metadata.target_commit)}
              </code>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-[#c9d1d9]">{title}</h2>
          <span className="text-xs text-[#8b949e]">
            Generated: {formatDate(metadata.generated_at)}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 16 16">
              <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z"/>
            </svg>
            <span className="text-[#8b949e]">Workspace:</span>
            <span className="text-[#58a6ff] font-mono">{metadata.workspace_name}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M11.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.128a2.251 2.251 0 11-1.5 0V5.372a2.25 2.25 0 111.5 0v1.836A2.492 2.492 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25zM4.25 12a.75.75 0 100 1.5.75.75 0 000-1.5zM3.5 3.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0z"/>
            </svg>
            <span className="text-[#8b949e]">Base:</span>
            <code className="text-[#c9d1d9] bg-[#0d1117] px-2 py-0.5 rounded font-mono text-xs">
              {shortenCommit(metadata.base_commit)}
            </code>
            <span className="text-[#8b949e]">→</span>
            <span className="text-[#8b949e]">Target:</span>
            <code className="text-[#c9d1d9] bg-[#0d1117] px-2 py-0.5 rounded font-mono text-xs">
              {shortenCommit(metadata.target_commit)}
            </code>
          </div>

          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 16 16">
              <path d="M1.75 2.5h12.5a.25.25 0 01.25.25v7.5a.25.25 0 01-.25.25H1.75a.25.25 0 01-.25-.25v-7.5a.25.25 0 01.25-.25zM0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0114.25 12H1.75A1.75 1.75 0 010 10.25v-7.5z"/>
            </svg>
            <span className="text-[#8b949e]">Diff:</span>
            <span className="text-[#c9d1d9] font-mono text-xs">{metadata.diff_file}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
