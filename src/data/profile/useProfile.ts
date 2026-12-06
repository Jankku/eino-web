import { useSuspenseQuery } from '@tanstack/react-query';
import { client } from '../client';

export const getProfileQuery = () => client.get('/profile');

export const useProfile = () => {
  return useSuspenseQuery({
    queryKey: ['profile'],
    queryFn: getProfileQuery,
  });
};
