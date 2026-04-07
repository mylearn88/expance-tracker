'use client';

import { useMemo, useEffect, useState, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useUIStore } from '@/store/ui';
import { createAppTheme } from '@/lib/theme';

const lightTheme = createAppTheme('light');

export default function MuiThemeProvider({ children }: { children: ReactNode }) {
  // Prevent hydration mismatch: always render light on server, switch on client
  const [mounted, setMounted] = useState(false);
  const { themeMode } = useUIStore();

  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync Tailwind dark class with Zustand state
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [themeMode]);

  return (
    <ThemeProvider theme={mounted ? theme : lightTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
