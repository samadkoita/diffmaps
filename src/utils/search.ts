import { Node, Section, SearchResult, ChangeType } from '../types/diffmap';

export function searchNodes(
  sections: Section[],
  query: string,
  filterType?: ChangeType
): SearchResult[] {
  if (!query && !filterType) return [];

  const results: SearchResult[] = [];
  const lowerQuery = query.toLowerCase();

  sections.forEach((section, sectionIndex) => {
    const traverse = (node: Node, path: string[] = []) => {
      const currentPath = [...path, node.text];

      // Check if node matches query
      const matchesQuery = !query || node.text.toLowerCase().includes(lowerQuery);
      const matchesFilter = !filterType || node.changeType === filterType;

      if (matchesQuery && matchesFilter) {
        results.push({
          node,
          path: currentPath,
          sectionIndex
        });
      }

      // Traverse children
      if (node.children) {
        node.children.forEach(child => traverse(child, currentPath));
      }
    };

    traverse(section.codemap);
  });

  return results;
}

export function highlightText(text: string, query: string): string {
  if (!query) return text;

  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-300">$1</mark>');
}
