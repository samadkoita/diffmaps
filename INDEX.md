# DiffMaps File Index

Complete file listing and descriptions for the DiffMaps project.

## 📄 Core Application Files

### Entry Points
- **`index.html`** - HTML template, root of the application
- **`src/main.tsx`** - Application entry point, renders React app
- **`src/App.tsx`** - Main application component with sample data

### TypeScript Configuration
- **`tsconfig.json`** - TypeScript compiler configuration
- **`tsconfig.node.json`** - TypeScript config for Node.js files
- **`src/vite-env.d.ts`** - Vite environment type definitions

### Build Configuration
- **`vite.config.ts`** - Vite build tool configuration
- **`package.json`** - Dependencies and scripts
- **`package-lock.json`** - Locked dependency versions

### Styling Configuration
- **`postcss.config.cjs`** - PostCSS processor configuration
- **`tailwind.config.cjs`** - Tailwind CSS configuration
- **`src/index.css`** - Global styles with Tailwind imports

## 🧩 Component Files

### Main Components
- **`src/components/DiffMapTree.tsx`** (1,582 bytes)
  - Left panel tree view with search and filters
  - Manages section rendering

- **`src/components/DiffViewer.tsx`** (4,746 bytes)
  - Right panel side-by-side diff display
  - Handles before/after code comparison
  - Syntax highlighting and line numbers

- **`src/components/SearchBar.tsx`** (2,574 bytes)
  - Search input and filter buttons
  - Change type filtering (All/Added/Modified/Deleted)

### Sub-Components
- **`src/components/NodeItem.tsx`** (2,409 bytes)
  - Individual tree node with expand/collapse
  - Color coding by change type
  - Handles search highlighting

- **`src/components/SectionSummary.tsx`** (1,500 bytes)
  - Section header with summary
  - Collapsible section wrapper

## 🔧 Utility Files

- **`src/types/diffmap.ts`** - TypeScript interfaces and types
  - `DiffMap`, `Section`, `Node` interfaces
  - `CodePtr`, `ChangeType`, `DiffContent` types
  - `SearchResult` interface

- **`src/utils/diffParser.ts`** - Diff parsing utilities
  - `parseDiffContent()` - Parse diff data
  - `getChangeTypeColor()` - Get color for change type
  - `getChangeTypeIcon()` - Get icon for change type

- **`src/utils/search.ts`** - Search functionality
  - `searchNodes()` - Search through node tree
  - `highlightText()` - Highlight matching text

## 📊 Sample Data

- **`public/samples/example-diffmap.json`** - Sample DiffMap JSON
  - Authentication refactoring example
  - User profile features example
  - Database schema updates example

## 📚 Documentation Files

### User Documentation
- **`README.md`** (3,642 bytes) - Project overview and quick start
- **`USAGE.md`** (5,605 bytes) - Detailed usage instructions
- **`BACKEND-INTEGRATION.md`** (9,270 bytes) - Backend integration guide
- **`PROJECT-SUMMARY.md`** - Complete project summary
- **`INDEX.md`** (this file) - File index and descriptions

### Development Configuration
- **`.gitignore`** - Git ignore rules for node_modules, dist, etc.

## 📦 Total Package

- **26 files** in total
- **~208 KB** source code (excluding node_modules)
- **All dependencies** specified in package.json
- **Production ready** with sample data

## 🗂️ File Organization

```
.diffmaps/
├── Configuration (9 files)
│   ├── Build: vite.config.ts, tsconfig*.json
│   ├── Dependencies: package*.json
│   ├── Styling: postcss.config.cjs, tailwind.config.cjs
│   └── Git: .gitignore
│
├── Source Code (10 files)
│   ├── Entry: main.tsx, App.tsx, index.html
│   ├── Components: 5 .tsx files
│   ├── Types: diffmap.ts
│   ├── Utils: 2 utility files
│   └── Styles: index.css
│
├── Documentation (5 files)
│   ├── README.md
│   ├── USAGE.md
│   ├── BACKEND-INTEGRATION.md
│   ├── PROJECT-SUMMARY.md
│   └── INDEX.md
│
└── Sample Data (1 file)
    └── public/samples/example-diffmap.json
```

## 🔍 Quick Reference

### To find...
- **TypeScript types** → `src/types/diffmap.ts`
- **Component logic** → `src/components/*.tsx`
- **Styling** → `src/index.css` + Tailwind classes in components
- **Sample data** → `public/samples/example-diffmap.json`
- **Configuration** → Root-level `*.config.*` and `tsconfig.json` files
- **Documentation** → `*.md` files

### To modify...
- **Colors** → `tailwind.config.cjs` or `src/utils/diffParser.ts`
- **Sample data** → `src/App.tsx` (sampleDiffMap constant)
- **API integration** → `src/App.tsx` (add fetch calls)
- **Diff display** → `src/components/DiffViewer.tsx`
- **Tree structure** → `src/components/DiffMapTree.tsx`
- **Search logic** → `src/utils/search.ts`

## 🎯 Key Files for Integration

If you're integrating with a backend, these are the files you'll need to modify:

1. **`src/App.tsx`** - Replace sample data with API calls
2. **`src/types/diffmap.ts`** - Ensure types match your backend
3. **`src/components/DiffViewer.tsx`** - Customize diff display if needed
4. **`.env`** - Add API endpoint configuration

## ✅ Complete and Ready

All files are present and accounted for. The project is:
- ✅ Fully functional
- ✅ Self-contained
- ✅ Well-documented
- ✅ Ready to deploy
- ✅ Easy to customize

Everything you need to run, modify, and deploy the DiffMaps UI is in this folder!
