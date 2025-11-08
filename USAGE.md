# DiffMaps Usage Guide

## Quick Start

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open your browser to:** `http://localhost:3000`

## Interface Overview

### Layout

The DiffMaps UI is divided into two main panels:

- **Left Panel (Tree View)**: Hierarchical view of all code changes
- **Right Panel (Diff Viewer)**: Side-by-side comparison of selected changes

### Tree View Features

#### Section Summaries
Each section has:
- A collapsible header (click to expand/collapse)
- An AI-generated summary explaining the changes
- A hierarchical tree of changed files and functions

#### Node Colors
Nodes are color-coded by change type:
- **Green background**: Added code
- **Red background**: Deleted code
- **Yellow background**: Modified code
- **Gray background**: Unchanged code

#### Node Icons
Each node has a prefix indicating its change type:
- `+` Added
- `-` Deleted
- `~` Modified
- `•` Unchanged

#### Navigation
- Click the **arrow** (▶/▼) to expand/collapse nodes
- Click the **node text** to view its diff in the right panel
- **Line numbers** appear on the right side of nodes with code pointers

### Search & Filter

#### Search Bar
- Type in the search box to find nodes by name
- Search is case-insensitive
- Matching text is highlighted in yellow

#### Filter Buttons
- **All**: Show all changes
- **+ Added**: Show only added code (green)
- **~ Modified**: Show only modified code (yellow)
- **- Deleted**: Show only deleted code (red)

### Diff Viewer

#### Header
- Shows the **node name** being viewed
- Displays the **file path and line number**
- Shows a **badge** indicating the change type

#### Side-by-Side View
- **Left side**: "Before" state (old code)
- **Right side**: "After" state (new code)
- Line numbers on both sides
- Changed lines are highlighted:
  - Red background for deletions
  - Green background for additions
  - Both sides highlighted for modifications

## Working with Your Own Data

### Option 1: Replace Sample Data

Edit `src/App.tsx` and replace the `sampleDiffMap` constant with your data:

```typescript
const sampleDiffMap: DiffMap = {
  sections: [
    // Your sections here
  ]
};
```

### Option 2: Load from API

Replace the sample data with an API call:

```typescript
const [diffMap, setDiffMap] = useState<DiffMap>({ sections: [] });

useEffect(() => {
  fetch('YOUR_API_ENDPOINT')
    .then(res => res.json())
    .then(data => setDiffMap(data))
    .catch(err => console.error('Failed to load diffmap:', err));
}, []);
```

### Option 3: Load from File

You can load the sample JSON file:

```typescript
useEffect(() => {
  fetch('/samples/example-diffmap.json')
    .then(res => res.json())
    .then(data => setDiffMap(data));
}, []);
```

## Data Format Requirements

Your DiffMap JSON must follow this structure:

```json
{
  "sections": [
    {
      "summary": "Description of changes with citations",
      "codemap": {
        "text": "Root node name",
        "changeType": "added|deleted|modified|unchanged",
        "code_ptr": {
          "file": "path/to/file.ts",
          "line": 42
        },
        "children": [
          // Nested nodes...
        ]
      }
    }
  ]
}
```

### Field Descriptions

- **summary** (required): Human-readable description of the section
- **text** (required): Display name for the node
- **changeType** (optional): One of: `added`, `deleted`, `modified`, `unchanged`
- **code_ptr** (optional): Location in the codebase
  - **file**: File path
  - **line**: Line number
- **children** (optional): Array of child nodes with the same structure

## Tips & Tricks

### Keyboard Navigation
Currently not implemented, but planned for future versions:
- Arrow keys to navigate tree
- Enter to expand/collapse
- Cmd/Ctrl + F for search

### Performance
- The tree view efficiently handles hundreds of nodes
- Search operates in real-time across all nodes
- Expand only the sections you need to improve scrolling performance

### Backend Integration
When integrating with your backend:
1. Ensure your API returns valid JSON matching the DiffMap interface
2. Handle loading states while fetching data
3. Display error messages if data fails to load
4. Consider caching diff maps for faster subsequent loads

### Customization
You can customize:
- Colors in `tailwind.config.cjs`
- Component styles in individual `.tsx` files
- Mock diff content in the `generateMockDiff` function

## Troubleshooting

### "No diff map data available"
- Check that your data structure matches the DiffMap interface
- Verify the API endpoint is returning data
- Look for errors in the browser console

### Search not working
- Ensure nodes have the `text` field populated
- Check that the search query is not empty
- Verify filter type is not conflicting with search

### Diff not showing
- Confirm the node has a `code_ptr` field
- Check that the node is clickable (cursor should change on hover)
- Verify `generateMockDiff` function is working correctly

### Styling issues
- Make sure Tailwind CSS is properly configured
- Check that `@import "tailwindcss"` is in `index.css`
- Verify PostCSS is processing styles correctly

## Building for Production

1. Build the app:
   ```bash
   npm run build
   ```

2. The output will be in the `dist/` directory

3. Preview the production build:
   ```bash
   npm run preview
   ```

4. Deploy the `dist/` directory to your hosting provider

## Next Steps

- Integrate with your backend DiffMap generation service
- Customize colors and branding
- Add authentication if needed
- Implement additional features (export, sharing, etc.)
