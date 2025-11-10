import { useState, useEffect } from 'react';
import { DiffMapTree } from './components/DiffMapTree';
import { DiffViewer } from './components/DiffViewer';
import { MetadataDisplay } from './components/MetadataDisplay';
import { DiffMap } from './types/diffmap';
import { parsePatchFile, extractFileContent, FileDiff, DiffLineInfo } from './utils/diffParser';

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

function App() {
  const [diffMap, setDiffMap] = useState<DiffMap>(emptyDiffMap);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [diffLines, setDiffLines] = useState<DiffLineInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [fileDiffs, setFileDiffs] = useState<Map<string, FileDiff>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load diffmap and patch file on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load the most recent diffmap JSON from output directory
        const diffmapResponse = await fetch('/output/diffmap_nanochat_20251109_152015.json');
        if (!diffmapResponse.ok) {
          throw new Error('Failed to load diffmap JSON');
        }
        const diffmapData: DiffMap = await diffmapResponse.json();
        setDiffMap(diffmapData);

        // Load the corresponding patch file
        if (diffmapData.metadata.diff_file) {
          const patchResponse = await fetch(`/output/${diffmapData.metadata.diff_file}`);
          if (!patchResponse.ok) {
            throw new Error('Failed to load patch file');
          }
          const patchContent = await patchResponse.text();
          const parsedDiffs = parsePatchFile(patchContent);
          setFileDiffs(parsedDiffs);
        }

        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleNodeClick = (path: string, line: number) => {
    setSelectedPath(path);
    setSelectedLine(line);

    console.log('Clicked path:', path, 'line:', line);
    console.log('Available paths in fileDiffs:', Array.from(fileDiffs.keys()));

    // Look up the file in the parsed diffs
    let fileDiff = fileDiffs.get(path);

    // If not found, try without the first directory component (e.g., "nanochat/common.py" -> "common.py")
    if (!fileDiff) {
      const pathParts = path.split('/');
      if (pathParts.length > 1) {
        const shorterPath = pathParts.slice(1).join('/');
        fileDiff = fileDiffs.get(shorterPath);
        console.log('Trying shorter path:', shorterPath, 'found:', !!fileDiff);
      }
    }

    if (fileDiff) {
      const { diffLines: extractedLines } = extractFileContent(fileDiff);
      setDiffLines(extractedLines);
    } else {
      // No diff found for this file
      console.warn('No diff found for path:', path);
      setDiffLines([{
        type: 'info',
        content: `Diff not available for this file. Path searched: ${path}`
      }]);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#161b22]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#30363d] border-t-[#58a6ff] mb-4"></div>
          <p className="text-[#8b949e]">Loading DiffMap...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#161b22]">
        <div className="text-center max-w-md">
          <div className="bg-[#161b22] border border-[#da3633] rounded-lg p-8">
            <svg className="w-16 h-16 text-[#f85149] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-lg font-semibold text-[#f85149] mb-2">Error Loading DiffMap</h2>
            <p className="text-sm text-[#8b949e]">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#161b22]">
      {/* Top Header - GitHub Style */}
      <header className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zm7 14.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
              </svg>
              <div>
                <h1 className="text-lg font-semibold text-white">DiffMaps</h1>
                <p className="text-xs text-[#8b949e]">Code change visualization</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-[#8b949e] bg-[#21262d] px-3 py-1.5 rounded-md border border-[#30363d]">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z"/>
              </svg>
              <span className="font-medium text-white">{diffMap.traces.length}</span>
              <span>traces</span>
            </div>
          </div>
        </div>
      </header>

      {/* Metadata Display */}
      <MetadataDisplay metadata={diffMap.metadata} title={diffMap.title} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Tree View */}
        <div className="w-[380px] border-r border-[#30363d] overflow-auto">
          <DiffMapTree
            traces={diffMap.traces}
            onNodeClick={handleNodeClick}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Right Panel - Diff Viewer */}
        <div className="flex-1 overflow-hidden">
          <DiffViewer
            selectedPath={selectedPath}
            selectedLine={selectedLine}
            diffLines={diffLines}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
