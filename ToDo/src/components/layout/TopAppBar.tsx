"use client";

import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import type { BottomNavRoute } from "@/types";

const TITLES: Record<BottomNavRoute, string> = {
  home: "Tasks",
  completed: "Completed",
  settings: "Settings",
};

interface TopAppBarProps {
  route: BottomNavRoute;
}

export function TopAppBar({ route }: TopAppBarProps) {
  return (
    <MuiAppBar
      position="sticky"
      elevation={0}
      color="default"
      className="border-b border-slate-200/80 bg-white/80 text-slate-900 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/80 dark:text-slate-100"
    >
      <Toolbar>
        <Typography variant="h6" component="h1" className="font-semibold tracking-tight">
          {TITLES[route]}
        </Typography>
      </Toolbar>
    </MuiAppBar>
  );
}
