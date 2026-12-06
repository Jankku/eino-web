import { useMutation } from '@tanstack/react-query';
import { client, type ApiBody } from '../client';

type ExportDataBody = ApiBody<'/profile/export', 'post'>;

const exportDataQuery = async (body: ExportDataBody) => {
  return await client.post('/profile/export', { json: body });
};

export const useExportData = () =>
  useMutation({
    throwOnError: false,
    mutationFn: exportDataQuery,
  });
