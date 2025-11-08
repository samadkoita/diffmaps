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
      return 'text-green-600 bg-green-50';
    case ChangeType.DELETED:
      return 'text-red-600 bg-red-50';
    case ChangeType.MODIFIED:
      return 'text-yellow-600 bg-yellow-50';
    default:
      return 'text-gray-600 bg-gray-50';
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
