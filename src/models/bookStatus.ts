import type { Schemas } from '../data/client';

export const bookStatus = [
  { value: 'reading', name: 'Reading' },
  { value: 'completed', name: 'Completed' },
  { value: 'on-hold', name: 'On-hold' },
  { value: 'dropped', name: 'Dropped' },
  { value: 'planned', name: 'Planned' },
] as const satisfies readonly { value: Schemas['Book']['status']; name: string }[];
