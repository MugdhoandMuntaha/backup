import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Next.js static export outputs to `out/`. After `npm run build`, run `npx cap sync`
 * (or `npm run cap:sync`) so the native project copies the web assets.
 */
const config: CapacitorConfig = {
  appId: "com.advancedtodo.app",
  appName: "Advanced To-Do",
  webDir: "out",
};

export default config;
