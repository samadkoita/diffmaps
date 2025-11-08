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

  const handleNodeClick = (node: Node) => {
    setSelectedNode(node);
    const { before, after } = generateMockDiff(node);
    setBeforeContent(before);
    setAfterContent(after);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Top Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
            </svg>
            <div>
              <h1 className="text-2xl font-bold">DiffMaps</h1>
              <p className="text-sm text-blue-100">Visualize Code Changes</p>
            </div>
          </div>
          <div className="text-sm text-blue-100">
            {diffMap.sections.length} sections loaded
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Tree View */}
        <div className="w-1/3 min-w-[400px] max-w-[600px] resize-x overflow-auto">
          <DiffMapTree
            sections={diffMap.sections}
            onNodeClick={handleNodeClick}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterType={filterType}
            onFilterChange={setFilterType}
          />
        </div>

        {/* Right Panel - Diff Viewer */}
        <div className="flex-1 overflow-hidden">
          <DiffViewer
            selectedNode={selectedNode}
            beforeContent={beforeContent}
            afterContent={afterContent}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
