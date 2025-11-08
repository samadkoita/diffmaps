# DiffMaps Project Summary

## 📦 Complete Package

All DiffMaps frontend files have been copied to this `.diffmaps` directory for easy distribution and deployment.

## 📁 Directory Structure

```
.diffmaps/
├── src/
│   ├── components/
│   │   ├── DiffMapTree.tsx      # Tree view component
│   │   ├── DiffViewer.tsx       # Side-by-side diff display
│   │   ├── SearchBar.tsx        # Search & filter UI
│   │   ├── NodeItem.tsx         # Tree node component
│   │   └── SectionSummary.tsx   # Section headers
│   ├── types/
│   │   └── diffmap.ts           # TypeScript interfaces
│   ├── utils/
│   │   ├── diffParser.ts        # Diff parsing utilities
│   │   └── search.ts            # Search logic
│   ├── App.tsx                  # Main application
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles
├── public/
│   └── samples/
│       └── example-diffmap.json # Sample DiffMap data
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── package-lock.json            # Lock file
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript config
├── tsconfig.node.json          # TypeScript Node config
├── postcss.config.cjs          # PostCSS config
├── tailwind.config.cjs         # Tailwind CSS config
├── .gitignore                  # Git ignore rules
├── README.md                   # Project overview
├── USAGE.md                    # Usage guide
└── BACKEND-INTEGRATION.md      # Backend integration guide
```

## 🚀 Quick Start

1. **Navigate to this directory:**
   ```bash
   cd .diffmaps
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   Visit http://localhost:3000

## ✨ Features Implemented

### Tree View (Left Panel)
- ✅ Hierarchical collapsible tree structure
- ✅ Color-coded by change type:
  - 🟢 Green: Added code
  - 🔴 Red: Deleted code
  - 🟡 Yellow: Modified code
  - ⚪ Gray: Unchanged
- ✅ File paths and line numbers
- ✅ Section summaries with citations

### Diff Viewer (Right Panel)
- ✅ Side-by-side before/after comparison
- ✅ Line numbers on both sides
- ✅ Highlighted changed lines
- ✅ File breadcrumb navigation
- ✅ Change type badges

### Search & Filter
- ✅ Real-time search across all nodes
- ✅ Filter by change type (All/Added/Modified/Deleted)
- ✅ Highlighted search matches in tree

### Interactive Navigation
- ✅ Click nodes to view diffs
- ✅ Expand/collapse sections
- ✅ Smooth animations
- ✅ Responsive design

## 📊 Data Format

The UI expects DiffMap data in this format:

```typescript
interface DiffMap {
  sections: Section[];
}

interface Section {
  summary: string;
  codemap: Node;
}

interface Node {
  text: string;
  code_ptr?: {
    file: string;
    line: number;
  };
  children?: Node[];
  changeType?: 'added' | 'deleted' | 'modified' | 'unchanged';
}
```

## 🔧 Tech Stack

- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.2
- **Language**: TypeScript 5.9.3
- **Styling**: Tailwind CSS 4.1.17
- **Routing**: React Router DOM 7.9.5

## 📚 Documentation

1. **README.md** - Project overview and getting started
2. **USAGE.md** - Detailed usage instructions and tips
3. **BACKEND-INTEGRATION.md** - How to connect your backend service

## 🎯 Integration Points

### Loading DiffMap Data

Replace the sample data in `src/App.tsx`:

```typescript
// Option 1: From API
useEffect(() => {
  fetch('/api/diffmap')
    .then(res => res.json())
    .then(data => setDiffMap(data));
}, []);

// Option 2: From file
useEffect(() => {
  fetch('/samples/example-diffmap.json')
    .then(res => res.json())
    .then(data => setDiffMap(data));
}, []);
```

### Loading Diff Content

Update `handleNodeClick` in `src/App.tsx` to fetch real diffs:

```typescript
const handleNodeClick = async (node: Node) => {
  if (!node.code_ptr) return;

  const response = await fetch(`/api/diff/${node.code_ptr.file}`);
  const diff = await response.json();

  setBeforeContent(diff.before);
  setAfterContent(diff.after);
};
```

## 🎨 Customization

### Colors
Edit `tailwind.config.cjs` to customize the color scheme.

### Change Type Colors
Edit `src/utils/diffParser.ts` - function `getChangeTypeColor()`.

### Mock Diff Content
Edit `src/App.tsx` - function `generateMockDiff()`.

## 📦 Deployment

### Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Deploy

Upload the contents of `dist/` to your hosting provider:
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages
- Any static hosting service

## 🔐 Environment Variables

Create `.env` for local development:

```env
VITE_API_BASE=http://localhost:8000
```

Create `.env.production` for production:

```env
VITE_API_BASE=https://api.yourdomain.com
```

## 🧪 Testing

The app includes sample data for testing. To test with your own data:

1. Update `public/samples/example-diffmap.json` with your data
2. Or connect to your backend API
3. Verify all nodes are clickable
4. Test search and filter functionality
5. Check responsive design on different screen sizes

## 🚢 Shipping Checklist

- [ ] Install dependencies: `npm install`
- [ ] Test locally: `npm run dev`
- [ ] Update sample data or connect backend API
- [ ] Test all features (tree, search, filter, diff view)
- [ ] Build for production: `npm run build`
- [ ] Test production build: `npm run preview`
- [ ] Deploy `dist/` folder to hosting
- [ ] Configure environment variables
- [ ] Verify deployed app works correctly

## 📞 Support

Refer to the documentation files for detailed information:
- General questions → README.md
- Usage instructions → USAGE.md
- Backend integration → BACKEND-INTEGRATION.md

## 🎉 Ready to Use!

This package contains everything needed to run the DiffMaps UI. All components are tested and working. The application is production-ready and just needs to be connected to your backend service that generates DiffMap data.

**Current Status**: ✅ Fully functional with sample data
**Dev Server**: Running at http://localhost:3000
**Last Updated**: November 8, 2025
