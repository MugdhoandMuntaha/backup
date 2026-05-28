"use client";

import { useMemo, type ReactNode } from "react";
import { CssBaseline, StyledEngineProvider, ThemeProvider } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { TasksProvider, useTasks } from "@/hooks/useTasks";
import { GlobalSnackbar } from "@/components/ui/GlobalSnackbar";

function ThemedShell({ children }: { children: ReactNode }) {
  const { resolvedMode } = useTasks();
  const theme = useMemo(
    () =>
      createTheme({
        palette: { mode: resolvedMode },
        shape: { borderRadius: 12 },
        typography: {
          fontFamily:
            'var(--font-roboto), "Roboto", "Helvetica Neue", Arial, sans-serif',
        },
      }),
    [resolvedMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
      <GlobalSnackbar />
    </ThemeProvider>
  );
}

export function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <StyledEngineProvider injectFirst>
      <TasksProvider>
        <ThemedShell>{children}</ThemedShell>
      </TasksProvider>
    </StyledEngineProvider>
  );
}
