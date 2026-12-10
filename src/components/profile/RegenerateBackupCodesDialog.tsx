import { useState } from 'react';
import DialogFooter, { DialogPrimaryButton } from '../common/DialogFooter';
import { Button, DialogContent, Stack, Typography } from '@mui/material';
import BaseDialog from '../common/BaseDialog';
import { z } from '../../zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseError, zodFields } from '../../utils/zodUtil';
import ErrorMessage from '../authentication/ErrorMessage';
import TextField from '../form/TextField';
import { useRegenerateBackupCodes } from '../../data/profile/useRegenerateBackupCodes';
import BackupCodes from './BackupCodes';

const twoFactorFormSchema = z.object({
  twoFactorCode: zodFields.twoFactorCode,
});

type RegenerateBackupCodesDialogProps = {
  visible: boolean;
  closeDialog: () => void;
};

export default function RegenerateBackupCodesDialog({
  visible,
  closeDialog,
}: RegenerateBackupCodesDialogProps) {
  const formMethods = useForm({
    defaultValues: { twoFactorCode: '' },
    resolver: zodResolver(twoFactorFormSchema),
  });
  const {
    handleSubmit,
    setError,
    reset: resetForm,
    formState: { errors },
  } = formMethods;
  const twoFactorCode = useWatch({ control: formMethods.control, name: 'twoFactorCode' });
  const regenerateBackupCodes = useRegenerateBackupCodes();
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const resetState = () => {
    resetForm();
    regenerateBackupCodes.reset();
    closeDialog();
  };

  const onSubmit = ({ twoFactorCode }: { twoFactorCode: string }) => {
    regenerateBackupCodes.mutate(twoFactorCode, {
      onSuccess: (codes) => setBackupCodes(codes),
      onError: async (error) => {
        const errors = parseError(error);
        setError('root.serverError', {
          message: errors[0].message,
        });
      },
    });
  };

  return (
    <BaseDialog
      title={backupCodes ? 'Save Your Backup Codes' : 'Regenerate Backup Codes'}
      maxWidth="xs"
      open={visible}
      onClose={backupCodes ? undefined : () => resetState()}
    >
      {backupCodes ? (
        <BackupCodes codes={backupCodes} onDone={resetState} />
      ) : (
        <FormProvider {...formMethods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogContent sx={{ pt: 0 }}>
              <Stack spacing={2}>
                <Typography component="p">
                  This replaces all your backup codes with a new set. Your old backup codes will
                  stop working.
                </Typography>
                <Stack spacing={1}>
                  <TextField
                    autoFocus
                    name="twoFactorCode"
                    label="Enter your 2FA code"
                    helperText="You can also use a backup code"
                    autoComplete="one-time-code"
                  />
                  {errors.root?.serverError?.message ? (
                    <ErrorMessage message={errors.root.serverError.message} />
                  ) : null}
                </Stack>
              </Stack>
            </DialogContent>
            <DialogFooter>
              <Button color="inherit" onClick={() => resetState()}>
                Cancel
              </Button>
              <DialogPrimaryButton
                loading={regenerateBackupCodes.isPending}
                disabled={!twoFactorCode.trim()}
                type="submit"
              >
                Regenerate codes
              </DialogPrimaryButton>
            </DialogFooter>
          </form>
        </FormProvider>
      )}
    </BaseDialog>
  );
}
