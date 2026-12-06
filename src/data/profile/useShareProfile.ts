import { useQuery } from '@tanstack/react-query';
import { isHTTPError } from 'ky';
import { client, type ApiBody } from '../client';

export type ShareTheme = NonNullable<ApiBody<'/profile/share', 'post'>['theme']>;

const shareProfileQuery = async (theme: ShareTheme, signal: AbortSignal) => {
  const res = await client.post('/profile/share', { json: { theme }, signal });
  return res.results[0].share_id;
};

export const useShareprofile = (visible: boolean, theme: ShareTheme) =>
  useQuery({
    enabled: visible,
    queryKey: ['shareProfile', theme],
    queryFn: ({ signal }) => shareProfileQuery(theme, signal),
    staleTime: 0,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) =>
      !(isHTTPError(error) && error.response.status < 500) && failureCount < 2,
  });
