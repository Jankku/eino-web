import { useWatch } from 'react-hook-form';
import DatePicker from './DatePicker';
import { isUnfinished } from '../../utils/statusUtil';

export default function FinishedDatePicker() {
  const status = useWatch({ name: 'status' });
  if (isUnfinished(status)) return null;

  return <DatePicker name="end_date" label="Finished" sx={{ marginTop: 1, flexGrow: 1 }} />;
}
