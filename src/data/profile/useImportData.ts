import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import type { ApiResponse } from '../client';

const importDataQuery = async (data: Blob) => {
  // Sends the export file as is, so it goes through ky directly instead of the typed JSON client.
  const res = await api
    .post('api/v2/profile/import', { body: data, timeout: 30_000 })
    .json<ApiResponse<'/profile/import', 'post'>>();
  return res.results[0];
};

const importedDataQueryKeys = [['books'], ['book'], ['movies'], ['movie'], ['profile']];

export const useImportData = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: (data: Blob) => importDataQuery(data),
    onSuccess: () =>
      Promise.all(
        importedDataQueryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
};
