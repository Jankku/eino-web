import { useQuery } from '@tanstack/react-query';
import { client, type Schemas } from '../client';

export type ShownBulletin = Schemas['ShownBulletinList']['results'][number];

const publicBulletinQuery = async () => {
  const res = await client.get('/bulletins/public');
  return res.results;
};

const userBulletinQuery = async () => {
  const res = await client.get('/bulletins/user');
  return res.results;
};

export const useBulletins = ({ loggedIn }: { loggedIn: boolean }) => {
  return useQuery({
    queryKey: ['bulletins', { loggedIn }],
    queryFn: () => (loggedIn ? userBulletinQuery() : publicBulletinQuery()),
    staleTime: Infinity,
  });
};
