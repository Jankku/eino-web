import { DateTime } from 'luxon';

/** Statuses of an item that has no meaningful end date yet. */
export const isUnfinished = (status: string) => ['reading', 'watching', 'planned'].includes(status);

/** Counts calendar days from the start date, as a book being read has no end date yet. */
export const getReadingText = (start: DateTime | null, now: DateTime = DateTime.now()) => {
  const today = now.startOf('day');
  const startDay = start?.startOf('day');
  if (!startDay || startDay > today) return 'Reading';
  if (startDay.hasSame(today, 'day')) return 'Started today';

  const unit = today.diff(startDay, 'days').days >= 365 ? 'years' : 'days';
  return `Reading for ${today.diff(startDay, unit).toHuman({ maximumFractionDigits: 0 })}`;
};
