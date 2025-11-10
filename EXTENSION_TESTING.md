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

**Click Nodes:**
- Click on a tree node (location box)
- Check browser console (F12) - should see log: `Node clicked: {path, line}`
- Navigation to GitHub will be implemented in Phase 2

### 4. Verify Mock Data

The extension includes these mock diffmap files:
- `diffmap_karpathy_nanochat_pr32_20251109_223312.json`
- `diffmap_nanochat_20251109_152015.json`
- `diffmap_nanochat_20251109_195432.json`
- `diffmap_nanochat_20251109_195502.json`

All should load correctly from the dropdown.

## Known Limitations (MVP)

These are intentionally deferred to Phase 2:

- ❌ No GitHub page detection
- ❌ No automatic side panel opening
- ❌ No backend integration
- ❌ No GitHub anchor navigation
- ❌ Clicking nodes only logs to console
- ❌ No content scripts or background workers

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
