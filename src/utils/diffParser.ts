import { DiffContent, ChangeType } from '../types/diffmap';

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
