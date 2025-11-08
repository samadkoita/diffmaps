# DiffMaps - Visualize Code Changes

A modern, interactive web UI for visualizing code changes through hierarchical diff maps, similar to CodeMaps but focused on diff visualization.

## Features

- **Hierarchical Tree View**: Collapsible tree structure showing code changes organized by sections
- **Side-by-Side Diff Viewer**: Compare before/after code with syntax highlighting
- **Color-Coded Changes**:
  - 🟢 Green: Added code
  - 🔴 Red: Deleted code
  - 🟡 Yellow: Modified code
- **Search & Filter**: Real-time search across all nodes with filtering by change type
- **Interactive Navigation**: Click any node to view corresponding diff
- **Section Summaries**: AI-generated summaries with citations to specific code changes

## Tech Stack

- **React** with TypeScript for type-safe component development
- **Vite** for fast development and building
- **Tailwind CSS** for modern, responsive styling
- **React Router DOM** for navigation

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

This will start the development server at `http://localhost:3000`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Data Format

The UI consumes DiffMap data in the following format:

```typescript
interface Node {
  text: string;
  code_ptr?: {
    file: string;
    line: number;
  };
  children?: Node[];
  changeType?: 'added' | 'deleted' | 'modified' | 'unchanged';
}

interface Section {
  summary: string;  // Summary with citations
  codemap: Node;
}

interface DiffMap {
  sections: Section[];
}
```

## Usage

1. **Load a DiffMap**: The application comes with sample data for demonstration
2. **Navigate the Tree**: Click the arrows to expand/collapse sections and nodes
3. **View Diffs**: Click on any node with a code pointer to see the diff
4. **Search**: Use the search bar to find specific changes
5. **Filter**: Filter changes by type (Added, Modified, Deleted)

## Project Structure

```
diffmaps/
├── src/
│   ├── components/
│   │   ├── DiffMapTree.tsx      # Tree view component
│   │   ├── DiffViewer.tsx       # Diff display component
│   │   ├── SearchBar.tsx        # Search & filter component
│   │   ├── NodeItem.tsx         # Individual tree node
│   │   └── SectionSummary.tsx   # Section with summary
│   ├── types/
│   │   └── diffmap.ts           # TypeScript interfaces
│   ├── utils/
│   │   ├── diffParser.ts        # Diff parsing utilities
│   │   └── search.ts            # Search logic
│   ├── App.tsx                  # Main application
│   └── main.tsx                 # Entry point
├── public/                      # Static assets
└── index.html                   # HTML template
```

## Backend Integration

To integrate with your backend service that generates DiffMaps:

1. Replace the sample data in `App.tsx` with an API call:

```typescript
useEffect(() => {
  fetch('/api/diffmap')
    .then(res => res.json())
    .then(data => setDiffMap(data));
}, []);
```

2. Ensure your backend returns data matching the DiffMap interface

## Future Enhancements

- Export diff maps as PDF or images
- Share diff maps with team members
- Dark mode support
- Keyboard shortcuts for navigation
- Diff statistics and analytics
- Integration with git repositories
- Real-time collaboration features

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
