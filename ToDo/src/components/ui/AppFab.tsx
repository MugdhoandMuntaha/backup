"use client";

import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";

interface AppFabProps {
  onClick: () => void;
  bottomOffset?: number;
  hidden?: boolean;
}

export function AppFab({ onClick, bottomOffset = 96, hidden }: AppFabProps) {
  if (hidden) {
    return null;
  }
  return (
    <Fab
      color="primary"
      aria-label="add task"
      onClick={onClick}
      sx={{
        position: "fixed",
        right: 16,
        bottom: bottomOffset,
        zIndex: (t) => t.zIndex.drawer + 1,
      }}
    >
      <AddIcon />
    </Fab>
  );
}
