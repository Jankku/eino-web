import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../client';

const regenerateBackupCodesQuery = async (twoFactorCode: string) => {
  const res = await client.post('/auth/2fa/backup-codes', { json: { twoFactorCode } });
  return res.results[0].backupCodes;
};

export const useRegenerateBackupCodes = () => {
  const queryClient = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: (twoFactorCode: string) => regenerateBackupCodesQuery(twoFactorCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bulletins'] });
    },
  });
};
