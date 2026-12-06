import type { Schemas } from '../data/client';

export const movieStatus = [
  { value: 'watching', name: 'Watching' },
  { value: 'completed', name: 'Completed' },
  { value: 'on-hold', name: 'On-hold' },
  { value: 'dropped', name: 'Dropped' },
  { value: 'planned', name: 'Planned' },
] as const satisfies readonly { value: Schemas['Movie']['status']; name: string }[];
