import { useState, useEffect } from 'react';
import { DiffMapTree } from '../components/DiffMapTree';
import { MetadataDisplay } from '../components/MetadataDisplay';
import { DiffMap } from '../types/diffmap';

// Default empty diffmap
const emptyDiffMap: DiffMap = {
  title: 'No DiffMap Loaded',
  metadata: {
    generated_at: new Date().toISOString(),
    repo_path: '',
    base_commit: '',
    target_commit: '',
    workspace_name: '',
    diff_file: ''
  },
  traces: []
};

// Default diffmap file to load
const DEFAULT_DIFFMAP = 'diffmap_karpathy_nanochat_pr32_20251109_223312.json';

export function SidePanelApp() {
  const [diffMap, setDiffMap] = useState<DiffMap>(emptyDiffMap);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load diffmap on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load mock diffmap file
        // In extension context, files are copied to root by publicDir config
        const diffmapResponse = await fetch(`/${DEFAULT_DIFFMAP}`);
        if (!diffmapResponse.ok) {
          throw new Error(`Failed to load diffmap: ${DEFAULT_DIFFMAP}`);
        }
        const diffmapData = await diffmapResponse.json();
        setDiffMap(diffmapData);

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleNodeClick = async (path: string, line: number) => {
    console.log('Node clicked:', { path, line });

    try {
      // Parse path format
      // Format 1: workspace://a/file:100-104 (line range)
      // Format 2: workspace://a/file:100 (single line)
      // Format 3: workspace://a/file (no line specified)
      let side = 'R'; // default to right
      let cleanPath = path;
      let lineRange: { start: number; end?: number } = { start: line };

      // Check for URI scheme (e.g., "karpathy_nanochat_pr32://b/nanochat/dataset.py:100-104")
      if (path.includes('://')) {
        const [, afterScheme] = path.split('://');

        // Extract line range if present
        let pathPart = afterScheme;
        const lineMatch = afterScheme.match(/:(\d+)(?:-(\d+))?$/);
        if (lineMatch) {
          lineRange.start = parseInt(lineMatch[1]);
          if (lineMatch[2]) {
            lineRange.end = parseInt(lineMatch[2]);
          }
          pathPart = afterScheme.substring(0, lineMatch.index);
        }

        // Detect side from a/ or b/ prefix
        if (pathPart.startsWith('a/')) {
          side = 'L';
          cleanPath = pathPart.substring(2); // remove 'a/' prefix
        } else if (pathPart.startsWith('b/')) {
          side = 'R';
          cleanPath = pathPart.substring(2); // remove 'b/' prefix
        } else {
          cleanPath = pathPart;
        }
      } else {
        // No URI scheme, check for direct a/ or b/ prefix
        let pathPart = path;
        const lineMatch = path.match(/:(\d+)(?:-(\d+))?$/);
        if (lineMatch) {
          lineRange.start = parseInt(lineMatch[1]);
          if (lineMatch[2]) {
            lineRange.end = parseInt(lineMatch[2]);
          }
          pathPart = path.substring(0, lineMatch.index!);
        }

        if (pathPart.startsWith('a/')) {
          side = 'L';
          cleanPath = pathPart.substring(2);
        } else if (pathPart.startsWith('b/')) {
          side = 'R';
          cleanPath = pathPart.substring(2);
        } else {
          cleanPath = pathPart;
        }
      }

      // Calculate SHA256 hash of the clean file path
      const encoder = new TextEncoder();
      const data = encoder.encode(cleanPath);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Build GitHub anchor with correct side
      // Single line: #diff-{hash}L100
      // Line range: #diff-{hash}L100-L104
      let anchor: string;
      if (lineRange.end && lineRange.end !== lineRange.start) {
        anchor = `#diff-${hashHex}${side}${lineRange.start}-${side}${lineRange.end}`;
      } else {
        anchor = `#diff-${hashHex}${side}${lineRange.start}`;
      }

      console.log('Path:', path, '→ Clean:', cleanPath, '→ Side:', side);
      console.log('Line range:', lineRange);
      console.log('Navigating to:', anchor);

      // Get the current active tab and update its URL with the anchor
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        // Get current URL and replace anchor
        const currentUrl = tab.url || '';
        const baseUrl = currentUrl.split('#')[0];
        const newUrl = baseUrl + anchor;

        await chrome.tabs.update(tab.id, { url: newUrl });
      }
    } catch (err) {
      console.error('Failed to navigate:', err);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0d1117]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#30363d] border-t-[#58a6ff] mb-4"></div>
          <p className="text-[#8b949e] text-sm">Loading DiffMap...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0d1117] p-4">
        <div className="text-center max-w-sm">
          <div className="bg-[#1c2128] border border-[#da3633] rounded-lg p-6">
            <svg className="w-12 h-12 text-[#f85149] mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-base font-semibold text-[#f85149] mb-2">Error Loading DiffMap</h2>
            <p className="text-xs text-[#8b949e]">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-auto bg-[#0d1117]">
      {/* Metadata Display - Compact mode for extension */}
      <div className="border-b border-[#30363d]">
        <MetadataDisplay metadata={diffMap.metadata} title={diffMap.title} compact={true} />
      </div>

      {/* Tree View - Scrolls with everything */}
      <DiffMapTree
        traces={diffMap.traces}
        onNodeClick={handleNodeClick}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        hideSearch={true}
      />
    </div>
  );
}
