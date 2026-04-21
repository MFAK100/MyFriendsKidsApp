import type { Config } from "tailwindcss";
import sharedConfig from "@myfriendskids/config/tailwind/web";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ],
  theme: sharedConfig.theme,
  plugins: sharedConfig.plugins
};

export default config;

