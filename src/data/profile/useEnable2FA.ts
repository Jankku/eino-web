import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';
import { setAccessToken, setRefreshToken } from '../../utils/tokenStorage';

const enable2FAQuery = async (twoFactorCode: string) => {
  const res = await client.post('/auth/2fa/enable', { json: { twoFactorCode } });
  // The backend revokes all earlier tokens, so continue the session with the returned ones.
  const { accessToken, refreshToken, backupCodes } = res.results[0];
  setAccessToken(accessToken);
  setRefreshToken(refreshToken);
  return backupCodes;
};

export const useEnable2FA = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: (twoFactorCode: string) => enable2FAQuery(twoFactorCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
};
