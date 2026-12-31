import { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import { DateTime } from 'luxon';
import Select from './Select';
import { isUnfinished } from '../../utils/statusUtil';

/** Status field that keeps end_date valid while FinishedDatePicker is hidden. */
export default function StatusSelect({ children }: { children: ReactNode }) {
  const {
    getValues,
    setValue,
    resetField,
    formState: { defaultValues },
  } = useFormContext();

  const onStatusChange = (status: string) => {
    const wasUnfinished = isUnfinished(getValues('status'));
    setValue('status', status, { shouldDirty: true, shouldTouch: true, shouldValidate: true });

    if (!wasUnfinished && isUnfinished(status)) {
      resetField('end_date');
    } else if (wasUnfinished && !isUnfinished(status) && isUnfinished(defaultValues?.status)) {
      // The saved end date is only a placeholder
      setValue('end_date', DateTime.now().toISO());
    }
  };

  return (
    <Select
      name="status"
      label="Status"
      onChange={(event) => onStatusChange(event.target.value as string)}
    >
      {children}
    </Select>
  );
}
