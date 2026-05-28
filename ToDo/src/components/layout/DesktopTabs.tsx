"use client";

import Paper from "@mui/material/Paper";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import type { BottomNavRoute } from "@/types";

interface DesktopTabsProps {
  value: BottomNavRoute;
  onChange: (route: BottomNavRoute) => void;
}

const ROUTE_TO_INDEX: Record<BottomNavRoute, number> = {
  home: 0,
  completed: 1,
  settings: 2,
};

const INDEX_TO_ROUTE: BottomNavRoute[] = ["home", "completed", "settings"];

export function DesktopTabs({ value, onChange }: DesktopTabsProps) {
  const index = ROUTE_TO_INDEX[value];

  return (
    <Paper
      elevation={0}
      className="sticky top-16 z-10 border-b border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/90 dark:text-slate-100"
      square
    >
      <Tabs
        value={index}
        onChange={(_, next) => onChange(INDEX_TO_ROUTE[next] ?? "home")}
        variant="fullWidth"
        textColor="primary"
        indicatorColor="primary"
        aria-label="Primary navigation"
      >
        <Tab label="Home" />
        <Tab label="Completed" />
        <Tab label="Settings" />
      </Tabs>
    </Paper>
  );
}
