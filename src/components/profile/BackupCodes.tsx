import { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  DialogContent,
  FormControlLabel,
  Stack,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import DialogFooter, { DialogPrimaryButton } from '../common/DialogFooter';
import { useCustomSnackbar } from '../../hooks/useCustomSnackbar';

type BackupCodesProps = {
  codes: string[];
  onDone: () => void;
};

export default function BackupCodes({ codes, onDone }: BackupCodesProps) {
  const { showSuccessSnackbar, showErrorSnackbar } = useCustomSnackbar();
  const [saved, setSaved] = useState(false);
  const text = codes.join('\n');

  const copyCodes = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccessSnackbar('Backup codes copied to clipboard');
    } catch {
      showErrorSnackbar('Failed to copy');
    }
  };

  const downloadCodes = () => {
    const url = URL.createObjectURL(
      new Blob([`Eino backup codes\n\n${text}\n`], { type: 'text/plain' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eino-backup-codes.txt';
    a.click();
    // Revoking synchronously can cancel the download in some browsers
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <DialogContent sx={{ pt: 0 }}>
        <Stack spacing={2}>
          <Typography component="p">
            Use a backup code to sign in if you lose access to your authenticator app. Store them
            somewhere safe, such as a password manager.
          </Typography>
          <Typography component="p" sx={{ fontWeight: 700, color: 'warning.main' }}>
            These codes are shown only once, and each code can be used only once.
          </Typography>
          <Box
            component="ul"
            aria-label="Backup codes"
            sx={(theme) => ({
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1,
              m: 0,
              px: 2,
              py: 1.5,
              listStyle: 'none',
              borderRadius: 2,
              backgroundColor: '#eee',
              fontFamily: 'monospace',
              fontSize: '1.125rem',
              textAlign: 'center',
              ...theme.applyStyles('dark', {
                backgroundColor: '#303030',
              }),
            })}
          >
            {codes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </Box>
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={copyCodes}>
              Copy all
            </Button>
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={downloadCodes}>
              Download .txt
            </Button>
          </Stack>
          <FormControlLabel
            control={<Checkbox checked={saved} onChange={(e) => setSaved(e.target.checked)} />}
            label="I've saved my backup codes"
          />
        </Stack>
      </DialogContent>
      <DialogFooter>
        <DialogPrimaryButton disabled={!saved} onClick={onDone}>
          Done
        </DialogPrimaryButton>
      </DialogFooter>
    </Box>
  );
}
