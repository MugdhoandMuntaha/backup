"use client";

import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Paper from "@mui/material/Paper";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import type { BottomNavRoute } from "@/types";

interface BottomNavProps {
  value: BottomNavRoute;
  onChange: (route: BottomNavRoute) => void;
}

export function BottomNav({ value, onChange }: BottomNavProps) {
  const index = value === "home" ? 0 : value === "completed" ? 1 : 2;

  return (
    <Paper
      className="text-slate-900 dark:text-slate-100"
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar,
        pb: "env(safe-area-inset-bottom, 0px)",
        borderRadius: 0,
      }}
      elevation={8}
    >
      <BottomNavigation
        showLabels
        value={index}
        onChange={(_, next) => {
          const route: BottomNavRoute =
            next === 0 ? "home" : next === 1 ? "completed" : "settings";
          onChange(route);
        }}
      >
        <BottomNavigationAction label="Home" icon={<HomeRoundedIcon />} />
        <BottomNavigationAction
          label="Completed"
          icon={<CheckCircleOutlineRoundedIcon />}
        />
        <BottomNavigationAction label="Settings" icon={<SettingsRoundedIcon />} />
      </BottomNavigation>
    </Paper>
  );
}
