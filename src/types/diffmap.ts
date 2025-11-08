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

export interface DiffMap {
  sections: Section[];
}

export interface DiffContent {
  before: string;
  after: string;
  file: string;
  changeType: ChangeType;
}

export interface SearchResult {
  node: Node;
  path: string[];
  sectionIndex: number;
}
