# Chrome Extension Testing Guide

## What We Built

A Chrome extension with a side panel that displays the DiffMaps tree UI using mock data.

## Features Implemented ✅

- ✅ Chrome extension with side panel
- ✅ React UI showing DiffMaps tree view
- ✅ Dropdown to select different mock diffmap files
- ✅ Search functionality across tree nodes
- ✅ Expand/collapse traces and nodes
- ✅ Metadata display showing commit info
- ✅ Full styling with GitHub dark theme
- ✅ Mock data from existing JSON files
- ✅ **GitHub diff navigation** - Click nodes to jump to code locations
- ✅ **Line range support** - Navigate to multi-line code blocks (e.g., lines 100-104)

## How to Test

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to: `chrome://extensions`

2. Enable **Developer mode** (toggle in top-right corner)

3. Click **"Load unpacked"**

4. Navigate to and select:
   ```
   /Users/samadkoita/diffmaps/extension/dist
   ```

5. The "DiffMaps" extension should now appear in your extensions list

### 2. Open the Side Panel

1. Click the DiffMaps extension icon in the Chrome toolbar
   (you may need to click the puzzle piece icon to see it)

2. The side panel should open on the right side of the browser

3. You should see:
   - DiffMaps header with icon
   - Dropdown to select different diffmap files
   - Trace count badge
   - Metadata section
   - Tree view with traces and nodes

### 3. Test Features

**Switch DiffMaps:**
- Use the dropdown to switch between different mock files
- The tree should update to show the new diffmap

**Search:**
- Type in the search box to filter tree nodes
- Matching nodes should highlight in yellow

**Tree Navigation:**
- Click arrows to expand/collapse traces
- Click arrows to expand/collapse tree nodes
- Scroll through the tree

**Navigate to GitHub Diff:**
- Open a GitHub commit or PR page (e.g., `https://github.com/karpathy/nanochat/commit/...`)
- Open the DiffMaps side panel
- Click on a tree node (location box)
- The GitHub page should navigate to the corresponding line in the diff
- Check browser console (F12) - should see logs:
  - `Node clicked: {path, line}`
  - `Navigating to: #diff-{hash}R{line}`

### 4. Verify Mock Data

The extension includes these mock diffmap files:
- `diffmap_karpathy_nanochat_pr32_20251109_223312.json`
- `diffmap_nanochat_20251109_152015.json`
- `diffmap_nanochat_20251109_195432.json`
- `diffmap_nanochat_20251109_195502.json`

All should load correctly from the dropdown.

## Known Limitations (MVP)

Currently implemented:
- ✅ GitHub diff navigation (click nodes to jump to lines)
- ✅ Left (L) vs Right (R) detection from path prefix (a/ vs b/)
- ✅ Background service worker (opens side panel)
- ✅ SHA256 hash calculation for GitHub anchors

Still deferred:
- ❌ No automatic GitHub page detection
- ❌ No automatic side panel opening on GitHub commits
- ❌ No backend integration (uses mock data only)
- ❌ No content scripts for advanced GitHub integration

## Troubleshooting

**Extension won't load:**
- Make sure you selected the `extension/dist` directory, not `extension`
- Check for errors in `chrome://extensions` under the DiffMaps extension
- Try clicking "Reload" button on the extension card

**Side panel is blank:**
- Open DevTools (F12) and check the Console tab for errors
- Look for errors like "Failed to load diffmap"
- Verify the dist directory contains .json files

**Tree not showing data:**
- Check browser console for fetch errors
- Verify the dropdown shows mock file names
- Try selecting a different file from dropdown

**Styling looks broken:**
- Check that `assets/sidepanel--*.css` exists in dist
- Reload the extension

**Navigation not working:**
- Make sure you're on a GitHub commit/PR diff page first
- Extension needs permission to access GitHub URLs (grant when prompted)
- Check console for error messages
- Verify the file path in the DiffMap matches GitHub's path exactly

## Development Workflow

To rebuild after making changes:

```bash
npm run build:extension
```

Then click the reload button on the extension in `chrome://extensions`.

## File Structure

```
extension/dist/
├── manifest.json                 # Extension config
├── extension/
│   ├── sidepanel.html           # Side panel entry
│   └── icons/                   # Extension icons
├── assets/
│   ├── sidepanel.html-*.js      # Bundled React app
│   └── sidepanel--*.css         # Bundled styles
└── diffmap_*.json               # Mock data files
```

## Next Steps (Phase 2)

1. Add background service worker for GitHub page detection
2. Add content script to parse GitHub commit URLs
3. Implement chrome.tabs messaging for navigation
4. Build GitHub anchor navigation system
5. Integrate with localhost:8000 backend
6. Add chrome.storage for caching diffmaps

## Success Criteria

This MVP successfully demonstrates:
- ✅ Extension loads in Chrome
- ✅ Side panel opens and displays UI
- ✅ Tree view works with all features
- ✅ Can switch between multiple mock files
- ✅ Search, expand/collapse all functional
- ✅ Styling matches existing app

The core UI is proven to work in an extension context!
