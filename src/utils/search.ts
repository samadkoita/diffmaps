import { ParsedTreeNode, Trace, SearchResult } from '../types/diffmap';

export function searchNodes(
  traces: Trace[],
  query: string
): SearchResult[] {
  if (!query) return [];

  const results: SearchResult[] = [];
  const lowerQuery = query.toLowerCase();

  traces.forEach((trace, traceIndex) => {
    const traverse = (node: ParsedTreeNode, path: string[] = []) => {
      const currentPath = [...path, node.text];

      // Check if node matches query
      const matchesQuery = node.text.toLowerCase().includes(lowerQuery);

      if (matchesQuery) {
        results.push({
          node,
          path: currentPath,
          traceIndex
        });
      }

      // Traverse children
      if (node.children && node.children.length > 0) {
        node.children.forEach(child => traverse(child, currentPath));
      }
    };

    // Search in parsed tree
    trace.parsedTree.forEach(rootNode => traverse(rootNode));
  });

  return results;
}

export function highlightText(text: string, query: string): string {
  if (!query) return text;

  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-300">$1</mark>');
}
