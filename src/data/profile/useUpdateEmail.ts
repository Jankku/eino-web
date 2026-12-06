import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client, type ApiBody } from '../client';

export type UpdateEmailBody = ApiBody<'/email/update', 'post'>;

const updateEmailQuery = async (body: UpdateEmailBody) => {
  return await client.post('/email/update', { json: body });
};

export const useUpdateEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: updateEmailQuery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
};
