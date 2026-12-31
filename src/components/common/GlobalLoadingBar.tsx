import { useEffect, useState } from 'react';
import { LinearProgress } from '@mui/material';
import { useIsFetching } from '@tanstack/react-query';

function DelayedProgress() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <LinearProgress
      aria-label="Loading"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        pointerEvents: 'none',
        zIndex: (theme) => theme.zIndex.tooltip + 1,
        // The page, dialog or button already shows its own spinner
        'body:has(.MuiCircularProgress-root) &': { display: 'none' },
      }}
    />
  );
}

export default function GlobalLoadingBar() {
  // Background refreshes keep their data on screen, so only count queries without data
  const loadingCount = useIsFetching({ predicate: (query) => query.state.data === undefined });

  return loadingCount > 0 ? <DelayedProgress /> : null;
}
