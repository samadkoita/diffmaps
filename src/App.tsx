import React, { useState, useEffect } from 'react';
import { DiffMapTree } from './components/DiffMapTree';
import { DiffViewer } from './components/DiffViewer';
import { DiffMap, Node, ChangeType } from './types/diffmap';

// Sample data for demonstration
const sampleDiffMap: DiffMap = {
  sections: [
    {
      summary: "Authentication system refactored to use JWT tokens instead of session-based auth. This improves scalability and allows for stateless authentication across microservices.",
      codemap: {
        text: "Authentication Module",
        changeType: ChangeType.MODIFIED,
        children: [
          {
            text: "login.ts",
            code_ptr: { file: "src/auth/login.ts", line: 1 },
            changeType: ChangeType.MODIFIED,
            children: [
              {
                text: "authenticateUser()",
                code_ptr: { file: "src/auth/login.ts", line: 15 },
                changeType: ChangeType.MODIFIED
              },
              {
                text: "generateJWT()",
                code_ptr: { file: "src/auth/login.ts", line: 45 },
                changeType: ChangeType.ADDED
              }
            ]
          },
          {
            text: "session.ts",
            code_ptr: { file: "src/auth/session.ts", line: 1 },
            changeType: ChangeType.DELETED
          }
        ]
      }
    },
    {
      summary: "Added new user profile management features including avatar upload, bio editing, and privacy settings. This addresses user feedback from Q4 2024 survey.",
      codemap: {
        text: "User Profile Features",
        changeType: ChangeType.ADDED,
        children: [
          {
            text: "profile.tsx",
            code_ptr: { file: "src/components/profile.tsx", line: 1 },
            changeType: ChangeType.ADDED,
            children: [
              {
                text: "AvatarUpload",
                code_ptr: { file: "src/components/profile.tsx", line: 25 },
                changeType: ChangeType.ADDED
              },
              {
                text: "BioEditor",
                code_ptr: { file: "src/components/profile.tsx", line: 67 },
                changeType: ChangeType.ADDED
              },
              {
                text: "PrivacySettings",
                code_ptr: { file: "src/components/profile.tsx", line: 120 },
                changeType: ChangeType.ADDED
              }
            ]
          }
        ]
      }
    },
    {
      summary: "Database migration to support new privacy settings table and user preferences. Includes indexes for improved query performance.",
      codemap: {
        text: "Database Schema Updates",
        changeType: ChangeType.MODIFIED,
        children: [
          {
            text: "Schema changes overview",
            children: [
              {
                text: "Added privacy_settings table with user_id, visibility_level, and data_sharing_consent columns"
              },
              {
                text: "Created composite index on (user_id, created_at) for faster lookups"
              },
              {
                text: "Added foreign key constraint linking to users table"
              }
            ]
          },
          {
            text: "migrations/",
            children: [
              {
                text: "003_add_privacy_settings.sql",
                code_ptr: { file: "db/migrations/003_add_privacy_settings.sql", line: 1 },
                changeType: ChangeType.ADDED
              },
              {
                text: "004_add_indexes.sql",
                code_ptr: { file: "db/migrations/004_add_indexes.sql", line: 1 },
                changeType: ChangeType.ADDED
              }
            ]
          }
        ]
      }
    },
    {
      summary: "Performance improvements and optimizations across the application. Focus on reducing bundle size and improving initial load time.",
      codemap: {
        text: "Performance Optimizations",
        changeType: ChangeType.MODIFIED,
        children: [
          {
            text: "Code splitting strategy",
            children: [
              {
                text: "Implemented lazy loading for profile page components"
              },
              {
                text: "Split authentication module into separate chunks"
              },
              {
                text: "Reduced main bundle size by 40% (from 850KB to 510KB)"
              }
            ]
          },
          {
            text: "Image optimization",
            children: [
              {
                text: "Converted all PNG assets to WebP format"
              },
              {
                text: "Implemented responsive image loading with srcset"
              },
              {
                text: "Added lazy loading for below-fold images"
              }
            ]
          },
          {
            text: "webpack.config.js",
            code_ptr: { file: "webpack.config.js", line: 1 },
            changeType: ChangeType.MODIFIED,
            children: [
              {
                text: "splitChunks configuration",
                code_ptr: { file: "webpack.config.js", line: 45 },
                changeType: ChangeType.MODIFIED
              }
            ]
          }
        ]
      }
    }
  ]
};

// Mock diff content generator
const generateMockDiff = (node: Node): { before: string; after: string } => {
  if (!node.code_ptr) {
    return { before: '', after: '' };
  }

  const fileName = node.code_ptr.file.split('/').pop() || '';

  if (node.changeType === ChangeType.ADDED) {
    return {
      before: '// This file did not exist',
      after: `// ${fileName}\n\nexport function ${node.text}() {\n  // New implementation\n  const token = generateSecureToken();\n  return validateAndReturn(token);\n}\n\nfunction generateSecureToken() {\n  return crypto.randomBytes(32).toString('hex');\n}\n\nfunction validateAndReturn(token: string) {\n  if (!token) throw new Error('Invalid token');\n  return { token, expiresIn: '24h' };\n}`
    };
  }

  if (node.changeType === ChangeType.DELETED) {
    return {
      before: `// ${fileName}\n\nexport function ${node.text}() {\n  // Old implementation\n  const sessionId = createSession();\n  return sessionId;\n}\n\nfunction createSession() {\n  return Math.random().toString(36);\n}`,
      after: '// This file was removed'
    };
  }

  // Modified
  return {
    before: `// ${fileName}\n\nexport function ${node.text}() {\n  // Old implementation\n  const sessionId = createSession();\n  storeSession(sessionId);\n  return { sessionId };\n}\n\nfunction createSession() {\n  return Math.random().toString(36);\n}\n\nfunction storeSession(id: string) {\n  sessionStorage.setItem('session', id);\n}`,
    after: `// ${fileName}\n\nexport function ${node.text}() {\n  // New implementation with JWT\n  const token = generateJWT();\n  return { token, expiresIn: '24h' };\n}\n\nfunction generateJWT() {\n  const payload = { userId: getCurrentUser() };\n  return jwt.sign(payload, process.env.JWT_SECRET);\n}\n\nfunction getCurrentUser() {\n  return context.user.id;\n}`
  };
};

function App() {
  const [diffMap, setDiffMap] = useState<DiffMap>(sampleDiffMap);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [beforeContent, setBeforeContent] = useState('');
  const [afterContent, setAfterContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<ChangeType | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleNodeClick = (node: Node) => {
    setSelectedNode(node);
    const { before, after } = generateMockDiff(node);
    setBeforeContent(before);
    setAfterContent(after);
  };

  // Handle file upload
  const handleUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const json = JSON.parse(event.target?.result as string);
            setDiffMap(json);
            alert('DiffMap loaded successfully!');
          } catch (error) {
            alert('Error parsing JSON file. Please check the format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Handle export
  const handleExport = () => {
    const dataStr = JSON.stringify(diffMap, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `diffmap-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Calculate stats
  const stats = React.useMemo(() => {
    let added = 0, modified = 0, deleted = 0, files = 0;
    
    const countNodes = (node: Node) => {
      if (node.code_ptr) {
        files++;
        if (node.changeType === ChangeType.ADDED) added++;
        else if (node.changeType === ChangeType.MODIFIED) modified++;
        else if (node.changeType === ChangeType.DELETED) deleted++;
      }
      node.children?.forEach(countNodes);
    };
    
    diffMap.sections.forEach(s => countNodes(s.codemap));
    return { added, modified, deleted, files, sections: diffMap.sections.length };
  }, [diffMap]);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[#0d1117] to-[#0a0e13]">
      {/* Top Header - Professional Style */}
      <header className="bg-[#161b22]/95 backdrop-blur-sm border-b border-[#30363d] shadow-lg">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-6">
            {/* Logo & Branding */}
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-[#1f6feb] to-[#1158c7] p-2 rounded-lg shadow-md">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zm7 14.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">DiffMaps</h1>
                <p className="text-xs text-[#8b949e] leading-none">Code Change Analyzer</p>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="hidden lg:flex items-center gap-3 pl-6 border-l border-[#30363d]">
              <div className="flex items-center gap-2 text-sm bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
                <svg className="w-4 h-4 text-[#58a6ff]" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z"/>
                </svg>
                <span className="font-semibold text-[#c9d1d9]">{stats.sections}</span>
                <span className="text-[#8b949e]">sections</span>
              </div>
              <div className="flex items-center gap-2 text-sm bg-[#21262d] px-3 py-1.5 rounded-lg border border-[#30363d]">
                <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z"/>
                </svg>
                <span className="font-semibold text-[#c9d1d9]">{stats.files}</span>
                <span className="text-[#8b949e]">files</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-[#3fb950] font-semibold bg-[#238636]/10 px-2 py-1 rounded border border-[#238636]/20">+{stats.added}</span>
                <span className="text-xs text-[#d29922] font-semibold bg-[#9e6a03]/10 px-2 py-1 rounded border border-[#9e6a03]/20">~{stats.modified}</span>
                <span className="text-xs text-[#f85149] font-semibold bg-[#da3633]/10 px-2 py-1 rounded border border-[#da3633]/20">-{stats.deleted}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleUpload}
              className="p-2 text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-lg transition-all" 
              title="Upload DiffMap JSON"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </button>
            <button 
              onClick={handleExport}
              className="p-2 text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-lg transition-all" 
              title="Export DiffMap as JSON"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
            <button 
              onClick={() => alert('Settings feature coming soon!')}
              className="p-2 text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-lg transition-all" 
              title="Settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <div className="w-px h-6 bg-[#30363d] mx-1"></div>
            <button 
              onClick={() => alert('Quick Actions menu coming soon!')}
              className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-[#1f6feb] to-[#1158c7] hover:from-[#1158c7] hover:to-[#0d419d] text-white text-sm font-medium rounded-lg transition-all shadow-md hover:shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Quick Actions
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Tree View */}
        <div className={`border-r border-[#30363d] overflow-hidden transition-all duration-300 ${sidebarCollapsed ? 'w-0' : 'w-[420px]'}`}>
          <DiffMapTree
            sections={diffMap.sections}
            onNodeClick={handleNodeClick}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterType={filterType}
            onFilterChange={setFilterType}
          />
        </div>

        {/* Sidebar Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute left-[420px] top-1/2 -translate-y-1/2 -translate-x-1/2 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#8b949e] hover:text-[#c9d1d9] p-1.5 rounded-full transition-all shadow-lg z-10"
          style={{ left: sidebarCollapsed ? '0' : '420px' }}
        >
          <svg className={`w-4 h-4 transition-transform ${sidebarCollapsed ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Right Panel - Diff Viewer */}
        <div className="flex-1 overflow-hidden">
          <DiffViewer
            selectedNode={selectedNode}
            beforeContent={beforeContent}
            afterContent={afterContent}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-[#161b22] border-t border-[#30363d] px-4 py-2 flex items-center justify-between text-xs text-[#8b949e]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#3fb950] rounded-full animate-pulse"></span>
            <span>Ready</span>
          </div>
          {selectedNode && (
            <div className="flex items-center gap-2 text-[#c9d1d9]">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              <span className="font-mono">{selectedNode.text}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span>DiffMaps v1.0.0</span>
          <span className="text-[#6e7681]">•</span>
          <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
