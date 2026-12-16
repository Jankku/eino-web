import { useMediaQuery, useTheme } from '@mui/material';

const columns = {
  list: { xs: 2, sm: 4, md: 3, lg: 4, xl: 5, xxl: 5 },
  home: { xs: 1, sm: 2, md: 3, lg: 3, xl: 3, xxl: 3 },
};

export function useColumnCalculator(variant: keyof typeof columns = 'list') {
  const { breakpoints } = useTheme();

  const matchesXxl = useMediaQuery(breakpoints.only('xxl'));
  const matchesXl = useMediaQuery(breakpoints.only('xl'));
  const matchesLg = useMediaQuery(breakpoints.only('lg'));
  const matchesMd = useMediaQuery(breakpoints.up('md'));
  const matchesSm = useMediaQuery(breakpoints.only('sm'));
  const matchesXs = useMediaQuery(breakpoints.only('xs'));

  const count = columns[variant];
  if (matchesXxl) return count.xxl;
  else if (matchesXl) return count.xl;
  else if (matchesLg) return count.lg;
  else if (matchesMd) return count.md;
  else if (matchesSm) return count.sm;
  else if (matchesXs) return count.xs;
  return 1;
}
