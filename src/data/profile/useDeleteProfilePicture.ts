import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const deleteProfilePictureQuery = async () => {
  const res = await client.delete('/profile/profilepicture');
  return res.results[0];
};

export const useDeleteProfilePicture = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: deleteProfilePictureQuery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
};
