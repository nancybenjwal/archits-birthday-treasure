// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv } from "vite";

export default (env: ConfigEnv) => {
  const pages = env.mode === "pages";
  const base = pages ? "/archits-birthday-treasure/" : "/";

  return defineConfig({
    vite: { base },
    // Pages publishes only dist/client; the temporary SSR build is used to
    // prerender index.html, never as a deployed backend.
    ...(pages ? { nitro: false as const } : {}),
    tanstackStart: {
      server: { entry: "server" },
      ...(pages ? {
        prerender: {
          enabled: true,
          autoStaticPathsDiscovery: false,
          crawlLinks: false,
          failOnError: true,
        },
        pages: [{ path: base }],
      } : {}),
    },
  })(env);
};
