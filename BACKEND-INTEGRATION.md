# Backend Integration Guide

This document explains how to integrate the DiffMaps frontend with your backend service that generates DiffMap data from git diffs.

## Overview

The frontend expects to receive DiffMap data from your backend in a specific JSON format. Your backend should:

1. Analyze git diffs or code changes
2. Generate hierarchical structure of changes
3. Return data in the DiffMap format
4. Optionally provide actual file content for diff display

## API Contract

### Endpoint: GET /api/diffmap

**Query Parameters:**
- `repo` (optional): Repository identifier
- `from` (optional): Starting commit/branch
- `to` (optional): Ending commit/branch
- `pr` (optional): Pull request number

**Response Format:**

```json
{
  "sections": [
    {
      "summary": "AI-generated summary with citations",
      "codemap": {
        "text": "Module or feature name",
        "changeType": "added|deleted|modified|unchanged",
        "code_ptr": {
          "file": "relative/path/to/file.ts",
          "line": 42
        },
        "children": [...]
      }
    }
  ]
}
```

### Endpoint: GET /api/diff/:file

**Path Parameters:**
- `file`: URL-encoded file path

**Query Parameters:**
- `from`: Starting commit/branch
- `to`: Ending commit/branch
- `line` (optional): Specific line number to highlight

**Response Format:**

```json
{
  "file": "path/to/file.ts",
  "changeType": "added|deleted|modified",
  "before": "// Previous file content",
  "after": "// New file content"
}
```

## Frontend Integration

### Step 1: Create API Service

Create a new file `src/services/api.ts`:

```typescript
import { DiffMap, DiffContent } from '../types/diffmap';

const API_BASE = process.env.VITE_API_BASE || 'http://localhost:8000';

export async function fetchDiffMap(
  repo?: string,
  from?: string,
  to?: string
): Promise<DiffMap> {
  const params = new URLSearchParams();
  if (repo) params.append('repo', repo);
  if (from) params.append('from', from);
  if (to) params.append('to', to);

  const response = await fetch(`${API_BASE}/api/diffmap?${params}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch diff map: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchDiff(
  file: string,
  from?: string,
  to?: string,
  line?: number
): Promise<DiffContent> {
  const params = new URLSearchParams();
  if (from) params.append('from', from);
  if (to) params.append('to', to);
  if (line) params.append('line', line.toString());

  const encodedFile = encodeURIComponent(file);
  const response = await fetch(
    `${API_BASE}/api/diff/${encodedFile}?${params}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch diff: ${response.statusText}`);
  }

  return response.json();
}
```

### Step 2: Update App Component

Update `src/App.tsx` to use the API:

```typescript
import { useState, useEffect } from 'react';
import { fetchDiffMap, fetchDiff } from './services/api';

function App() {
  const [diffMap, setDiffMap] = useState<DiffMap>({ sections: [] });
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [beforeContent, setBeforeContent] = useState('');
  const [afterContent, setAfterContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load diff map on mount
  useEffect(() => {
    loadDiffMap();
  }, []);

  const loadDiffMap = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchDiffMap();
      setDiffMap(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load diff map');
      console.error('Error loading diff map:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = async (node: Node) => {
    if (!node.code_ptr) return;

    setSelectedNode(node);

    try {
      const diff = await fetchDiff(node.code_ptr.file);
      setBeforeContent(diff.before);
      setAfterContent(diff.after);
    } catch (err) {
      console.error('Error fetching diff:', err);
      // Fallback to mock data
      const mock = generateMockDiff(node);
      setBeforeContent(mock.before);
      setAfterContent(mock.after);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading diff map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl font-semibold">Error loading diff map</p>
          <p className="mt-2">{error}</p>
          <button
            onClick={loadDiffMap}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Rest of component...
}
```

### Step 3: Environment Configuration

Create `.env` file for local development:

```env
VITE_API_BASE=http://localhost:8000
```

Create `.env.production` for production:

```env
VITE_API_BASE=https://your-backend-api.com
```

## Backend Requirements

Your backend should implement the following:

### 1. DiffMap Generation

The backend should:
- Parse git diffs or analyze code changes
- Group related changes into logical sections
- Generate summaries for each section
- Create hierarchical tree structure
- Identify change types (added/deleted/modified)

Example Python pseudo-code:

```python
def generate_diffmap(repo_path, from_commit, to_commit):
    # Get git diff
    diff = git.diff(from_commit, to_commit)

    # Analyze changes
    changes = analyze_diff(diff)

    # Group into sections
    sections = group_by_feature(changes)

    # Generate summaries (using AI or templates)
    for section in sections:
        section.summary = generate_summary(section)

    # Build hierarchical structure
    diffmap = build_tree(sections)

    return diffmap
```

### 2. File Content Retrieval

The backend should:
- Retrieve file content from git at specific commits
- Return both before and after versions
- Handle binary files appropriately
- Support syntax highlighting hints

Example Python pseudo-code:

```python
def get_file_diff(repo_path, file_path, from_commit, to_commit):
    # Get file content at both commits
    before = git.show(f"{from_commit}:{file_path}")
    after = git.show(f"{to_commit}:{file_path}")

    # Determine change type
    change_type = determine_change_type(before, after)

    return {
        "file": file_path,
        "changeType": change_type,
        "before": before,
        "after": after
    }
```

## Example Backend Structure

```
backend/
├── api/
│   ├── routes.py          # API endpoints
│   └── middleware.py      # CORS, auth, etc.
├── services/
│   ├── git_service.py     # Git operations
│   ├── diff_parser.py     # Parse diffs
│   ├── tree_builder.py    # Build hierarchical structure
│   └── summarizer.py      # Generate summaries
├── models/
│   └── diffmap.py         # Data models
└── main.py                # Entry point
```

## Security Considerations

1. **Authentication**: Implement proper auth if dealing with private repos
2. **Rate Limiting**: Prevent abuse of API endpoints
3. **Input Validation**: Sanitize repo paths and commit references
4. **CORS**: Configure appropriate CORS headers
5. **File Access**: Restrict access to authorized repositories only

## Performance Optimization

1. **Caching**: Cache generated DiffMaps for frequently accessed commits
2. **Lazy Loading**: Return minimal data first, load details on demand
3. **Compression**: Use gzip compression for API responses
4. **Pagination**: For very large diffs, consider paginating sections
5. **Background Processing**: Generate DiffMaps asynchronously for large changes

## Testing the Integration

### 1. Start your backend:
```bash
# Your backend start command
python main.py
# or
npm run start
```

### 2. Start the frontend:
```bash
npm run dev
```

### 3. Test API endpoints:
```bash
# Test diffmap endpoint
curl http://localhost:8000/api/diffmap?from=main&to=feature-branch

# Test diff endpoint
curl http://localhost:8000/api/diff/src%2Findex.ts?from=main&to=HEAD
```

## Troubleshooting

### CORS Issues
If you see CORS errors in the browser console:

```python
# Python Flask example
from flask_cors import CORS
app = Flask(__name__)
CORS(app, origins=['http://localhost:3000'])
```

### API Not Responding
- Check backend is running on the correct port
- Verify `VITE_API_BASE` environment variable
- Check network tab in browser dev tools

### Data Format Errors
- Validate your backend response against the DiffMap TypeScript interface
- Use JSON schema validation
- Add logging to track data transformation

## Next Steps

1. Implement the backend API endpoints
2. Test with real git repositories
3. Add authentication if needed
4. Deploy both frontend and backend
5. Monitor performance and optimize as needed
