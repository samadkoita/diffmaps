import { DiffContent, ChangeType, Location } from '../types/diffmap';

export function parseDiffContent(
  file: string,
  changeType: ChangeType,
  beforeContent: string = '',
  afterContent: string = ''
): DiffContent {
  return {
    file,
    changeType,
    before: beforeContent,
    after: afterContent
  };
}

export function getChangeTypeColor(changeType?: ChangeType): string {
  switch (changeType) {
    case ChangeType.ADDED:
      return 'text-[#3fb950]';
    case ChangeType.DELETED:
      return 'text-[#f85149]';
    case ChangeType.MODIFIED:
      return 'text-[#d29922]';
    default:
      return 'text-[#8b949e]';
  }
}

export function getChangeTypeIcon(changeType?: ChangeType): string {
  switch (changeType) {
    case ChangeType.ADDED:
      return '+';
    case ChangeType.DELETED:
      return '-';
    case ChangeType.MODIFIED:
      return '~';
    default:
      return '•';
  }
}

/**
 * Parse a unified diff patch file and extract file diffs
 */
export interface FileDiff {
  oldPath: string;
  newPath: string;
  hunks: DiffHunk[];
  changeType: ChangeType;
}

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: string[];
}

export function parsePatchFile(patchContent: string): Map<string, FileDiff> {
  const fileDiffs = new Map<string, FileDiff>();
  const lines = patchContent.split('\n');

  let currentFile: FileDiff | null = null;
  let currentHunk: DiffHunk | null = null;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // File header: diff --git a/file b/file
    if (line.startsWith('diff --git ')) {
      // Save previous file before starting a new one
      if (currentFile) {
        if (currentHunk) {
          currentFile.hunks.push(currentHunk);
        }
        fileDiffs.set(currentFile.newPath, currentFile);
      }

      const match = line.match(/diff --git a\/(.+) b\/(.+)/);
      if (match) {
        currentFile = {
          oldPath: match[1],
          newPath: match[2],
          hunks: [],
          changeType: ChangeType.MODIFIED
        };
        currentHunk = null;
      }
    }
    // Old file: --- a/file or --- /dev/null
    else if (line.startsWith('--- ')) {
      if (line.includes('/dev/null') && currentFile) {
        currentFile.changeType = ChangeType.ADDED;
      }
    }
    // New file: +++ b/file or +++ /dev/null
    else if (line.startsWith('+++ ')) {
      if (line.includes('/dev/null') && currentFile) {
        currentFile.changeType = ChangeType.DELETED;
      }
    }
    // Hunk header: @@ -1,5 +1,7 @@
    else if (line.startsWith('@@')) {
      if (currentFile && currentHunk) {
        currentFile.hunks.push(currentHunk);
      }

      const match = line.match(/@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
      if (match) {
        currentHunk = {
          oldStart: parseInt(match[1]),
          oldLines: parseInt(match[2] || '1'),
          newStart: parseInt(match[3]),
          newLines: parseInt(match[4] || '1'),
          lines: []
        };
      }
    }
    // Hunk content
    else if (currentHunk && (line.startsWith('+') || line.startsWith('-') || line.startsWith(' '))) {
      currentHunk.lines.push(line);
    }

    i++;
  }

  // Save last file and hunk
  if (currentFile) {
    if (currentHunk) {
      currentFile.hunks.push(currentHunk);
    }
    fileDiffs.set(currentFile.newPath, currentFile);
  }

  return fileDiffs;
}

export interface DiffLineInfo {
  type: 'added' | 'removed' | 'context' | 'info';
  oldLineNum?: number;
  newLineNum?: number;
  content: string;
}

/**
 * Extract structured diff information with correct line numbers
 */
export function extractFileContent(
  fileDiff: FileDiff | undefined
): { diffLines: DiffLineInfo[] } {
  if (!fileDiff) {
    return { diffLines: [] };
  }

  const diffLines: DiffLineInfo[] = [];

  for (const hunk of fileDiff.hunks) {
    // Add hunk header
    diffLines.push({
      type: 'info',
      content: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`
    });

    let oldLineNum = hunk.oldStart;
    let newLineNum = hunk.newStart;

    for (const line of hunk.lines) {
      if (line.startsWith('-')) {
        // Line removed - only has old line number
        diffLines.push({
          type: 'removed',
          oldLineNum: oldLineNum,
          content: line.substring(1)
        });
        oldLineNum++;
      } else if (line.startsWith('+')) {
        // Line added - only has new line number
        diffLines.push({
          type: 'added',
          newLineNum: newLineNum,
          content: line.substring(1)
        });
        newLineNum++;
      } else {
        // Context line - has both line numbers
        diffLines.push({
          type: 'context',
          oldLineNum: oldLineNum,
          newLineNum: newLineNum,
          content: line.substring(1)
        });
        oldLineNum++;
        newLineNum++;
      }
    }
  }

  return { diffLines };
}

/**
 * Parse file reference from new schema format
 * Supports formats like:
 * - "workspace_name://b/tasks/spellingbee.py:113"
 * - "1a" (location ID reference)
 */
export function parseFileReference(
  reference: string | null,
  locations: Location[]
): { path: string; line: number } | null {
  if (!reference) return null;

  // Check if it's a location ID reference (like "1a")
  const location = locations.find(loc => loc.id === reference);
  if (location) {
    // Parse the path from the location
    // Format: "workspace_name://b/tasks/spellingbee.py" -> "tasks/spellingbee.py"
    // The workspace name can be any string before ://
    const pathMatch = location.path.match(/^[^:]+:\/\/[ab]\/(.+)/);
    if (pathMatch) {
      return {
        path: pathMatch[1],
        line: location.lineNumber
      };
    }
  }

  // Otherwise, try to parse as direct file reference
  // Format: "workspace_name://b/tasks/spellingbee.py:113" -> "tasks/spellingbee.py", 113
  const match = reference.match(/^[^:]+:\/\/[ab]\/(.+?)(?::(\d+))?$/);
  if (match) {
    return {
      path: match[1],
      line: parseInt(match[2] || '1')
    };
  }

  return null;
}
