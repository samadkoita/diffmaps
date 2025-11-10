export interface CodePtr {
  file: string;
  line: number;
}

export enum ChangeType {
  ADDED = 'added',
  DELETED = 'deleted',
  MODIFIED = 'modified',
  UNCHANGED = 'unchanged'
}

// Old schema types (kept for backward compatibility)
export interface Node {
  text: string;
  code_ptr?: CodePtr;
  children?: Node[];
  changeType?: ChangeType;
}

export interface Section {
  summary: string;
  codemap: Node;
}

// New schema types
export interface Metadata {
  generated_at: string;
  repo_path: string;
  base_commit: string;
  target_commit: string;
  workspace_name: string;
  diff_file: string;
}

export interface Location {
  id: string;
  path: string;
  lineNumber: number;
  lineContent: string;
  title: string;
  description: string;
}

export interface ParsedTreeNode {
  text: string;
  reference: string | null;
  indent_level: number;
  children: ParsedTreeNode[];
}

export interface Trace {
  id: string;
  title: string;
  description: string;
  locations: Location[];
  traceTextDiagram: string;
  traceGuide: string;
  parsedTree: ParsedTreeNode[];
}

export interface DiffMap {
  title: string;
  metadata: Metadata;
  traces: Trace[];
}

export interface DiffContent {
  before: string;
  after: string;
  file: string;
  changeType: ChangeType;
}

export interface SearchResult {
  node: ParsedTreeNode;
  path: string[];
  traceIndex: number;
}
