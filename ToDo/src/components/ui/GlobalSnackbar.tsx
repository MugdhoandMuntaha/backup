"use client";

import type { SyntheticEvent } from "react";
import Snackbar, { type SnackbarCloseReason } from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useTasks } from "@/hooks/useTasks";

export function GlobalSnackbar() {
  const {
    snackbarOpen,
    snackbarMessage,
    snackbarSeverity,
    closeSnackbar,
  } = useTasks();

  const handleClose = (_: Event | SyntheticEvent, _reason: SnackbarCloseReason) => {
    closeSnackbar();
  };

  return (
    <Snackbar
      open={snackbarOpen}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      sx={{ bottom: { xs: 88, md: 24 } }}
    >
      <Alert
        onClose={closeSnackbar}
        severity={snackbarSeverity}
        variant="filled"
        sx={{ width: "100%" }}
      >
        {snackbarMessage}
      </Alert>
    </Snackbar>
  );
}
