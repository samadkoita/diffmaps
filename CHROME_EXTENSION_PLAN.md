# Chrome Extension Implementation Plan

## Overview
Convert DiffMaps into a Chrome extension with side panel UI that displays codemaps for GitHub commits.

## MVP Scope (Phase 1)

### What We're Building
- Chrome extension with side panel showing DiffMaps tree UI
- Loads mock diffmap data (from existing JSON files)
- Opens when user clicks extension icon
- Tree view with all existing features (search, expand/collapse)
- **Deferred:** GitHub anchor navigation (Phase 2)
- **Deferred:** Backend integration (Phase 2)
- **Deferred:** Auto-detection of GitHub pages (Phase 2)

### Architecture

```
┌─────────────────────────────────────────────────┐
│           Chrome Browser Window                  │
│  ┌──────────────┐  ┌─────────────────────────┐ │
│  │ Side Panel   │  │  Main Window            │ │
│  │              │  │  (Any page)             │ │
│  │ [Tree View]  │  │                         │ │
│  │ [Search]     │  │                         │ │
│  │ [Metadata]   │  │                         │ │
│  │              │  │                         │ │
│  │ Mock Data    │  │                         │ │
│  │ Loaded       │  │                         │ │
│  └──────────────┘  └─────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

---

## Implementation Steps

### Step 1: Extension Structure (30 min)
- [ ] Create `extension/` directory
- [ ] Create `extension/manifest.json` (Chrome Extension v3 config)
- [ ] Create `extension/icons/` with placeholder icons
- [ ] Create `extension/sidepanel.html` (entry point for React app)
- [ ] Test: Load unpacked extension in Chrome

### Step 2: Build Configuration (45 min)
- [ ] Install `@crxjs/vite-plugin` package
- [ ] Create `vite.config.extension.ts` for extension builds
- [ ] Update `package.json` with extension build script
- [ ] Configure output to `extension/dist/`
- [ ] Test: Run build, verify files generated correctly

### Step 3: Side Panel React App (1 hour)
- [ ] Create `src/extension/SidePanelApp.tsx` (wrapper for existing components)
- [ ] Create `src/extension/sidepanel.tsx` (React entry point)
- [ ] Load mock diffmap data from `/output/diffmap_*.json`
- [ ] Render DiffMapTree component
- [ ] Add basic loading state
- [ ] Test: Side panel displays tree with mock data

### Step 4: Component Adaptation (1 hour)
- [ ] Keep all existing components as-is (TreeNode, TraceSummary, etc.)
- [ ] Remove DiffViewer from side panel (not needed in MVP)
- [ ] Adapt MetadataDisplay for side panel width
- [ ] Add simple data selector (dropdown to switch between mock files)
- [ ] Test: All tree features work (expand/collapse, search)

### Step 5: Styling Adjustments (30 min)
- [ ] Ensure Tailwind CSS works in extension context
- [ ] Adjust widths for narrow side panel (~400px)
- [ ] Test dark theme consistency
- [ ] Verify syntax highlighting styles load correctly

### Step 6: Polish & Testing (45 min)
- [ ] Add error boundaries for React errors
- [ ] Add "no data" empty state
- [ ] Test with multiple mock diffmap files
- [ ] Test tree search functionality
- [ ] Test expand/collapse all
- [ ] Verify performance with large diffs

---

## File Structure

```
diffmaps/
├── extension/                    # NEW: Extension files
│   ├── manifest.json            # Extension config
│   ├── sidepanel.html           # Side panel HTML entry
│   ├── icons/                   # Extension icons
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── dist/                    # Build output (gitignored)
│
├── src/
│   ├── extension/               # NEW: Extension-specific code
│   │   ├── SidePanelApp.tsx    # Main side panel component
│   │   └── sidepanel.tsx       # React entry point
│   │
│   ├── components/              # EXISTING: Reuse as-is
│   │   ├── DiffMapTree.tsx
│   │   ├── TreeNode.tsx
│   │   ├── TraceSummary.tsx
│   │   ├── TraceGuide.tsx
│   │   ├── MetadataDisplay.tsx
│   │   └── SearchBar.tsx
│   │
│   ├── types/                   # EXISTING: Reuse as-is
│   │   └── diffmap.ts
│   │
│   └── utils/                   # EXISTING: Reuse as-is
│       └── search.ts
│
├── output/                      # EXISTING: Mock data
│   ├── diffmap_*.json
│   └── diff_*.patch
│
├── vite.config.extension.ts     # NEW: Extension build config
├── package.json                 # UPDATE: Add CRXJS plugin
└── CHROME_EXTENSION_PLAN.md     # This file
```

---

## Technical Details

### manifest.json (v3)
```json
{
  "manifest_version": 3,
  "name": "DiffMaps",
  "version": "0.1.0",
  "description": "Visualize code changes with interactive codemaps",
  "permissions": ["sidePanel"],
  "action": {
    "default_title": "Open DiffMaps"
  },
  "side_panel": {
    "default_path": "sidepanel.html"
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### Dependencies to Add
```json
{
  "devDependencies": {
    "@crxjs/vite-plugin": "^2.0.0"
  }
}
```

### Build Script
```json
{
  "scripts": {
    "dev:extension": "vite -c vite.config.extension.ts",
    "build:extension": "vite build -c vite.config.extension.ts"
  }
}
```

---

## Success Criteria (MVP)

✅ Extension loads in Chrome (chrome://extensions)
✅ Click extension icon → side panel opens
✅ Side panel displays DiffMaps tree UI
✅ Can switch between different mock diffmap files
✅ Search works across tree nodes
✅ Expand/collapse works correctly
✅ Tree styling looks good in narrow side panel
✅ Performance is smooth with large diffs

---

## Completed Beyond MVP ✅

- ✅ **GitHub anchor navigation** - SHA256 hash calculation + L/R detection
- ✅ **Background service worker** - Opens side panel on icon click
- ✅ **Smart L/R detection** - Parses git diff path format (a/ vs b/)
- ✅ **Chrome tabs API** - Updates main window URL with anchors

## Deferred to Phase 2

- GitHub page detection (auto-detect commit/PR pages)
- Automatic side panel opening on GitHub commits
- Backend integration (localhost:8000 for generating diffmaps)
- Chrome storage for caching diffmaps
- Content scripts for advanced GitHub integration

---

## Estimated Time: 4-5 hours

This gets us a fully functional side panel extension with mock data, proving the UI works in an extension context before adding complexity.

---

## Testing Plan

1. **Load Extension**
   - Go to `chrome://extensions`
   - Enable Developer Mode
   - Click "Load unpacked"
   - Select `extension/dist/` folder

2. **Open Side Panel**
   - Click extension icon in toolbar
   - Verify side panel opens
   - Verify DiffMaps UI appears

3. **Test Features**
   - Select different mock diffmap files
   - Search for text in tree
   - Expand/collapse traces
   - Verify metadata displays correctly
   - Check console for errors

4. **Test Styling**
   - Verify dark theme
   - Check text readability
   - Verify tree guide lines render
   - Check code syntax highlighting in location boxes

---

## Notes

- Using mock data allows us to validate the UI/UX before dealing with GitHub API complexity
- Side panel width is ~400px by default, design should accommodate this
- Chrome Side Panel API requires Chrome 114+
- Extension runs in isolated context, so styles must be bundled
- No need for content scripts or background workers in Phase 1
