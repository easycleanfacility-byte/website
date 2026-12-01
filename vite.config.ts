// TanStack Start config. Two build targets (see src/server/db.ts and media.ts):
// - On Vercel (VERCEL is set during its builds): Vercel functions, with the database in
//   Turso and uploads in Vercel Blob. Nitro writes .vercel/output, which Vercel deploys.
// - Elsewhere: a plain Node server (`npm run build && npm start`) using ./data on disk.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";

/**
 * NITRO_PRESET wins (vercel.json's build command sets it to "vercel"); otherwise Vercel's own
 * build variables, otherwise a Node server.
 */
function buildTarget() {
  const env = process.env;
  if (env["NITRO_PRESET"]) return env["NITRO_PRESET"];
  return env["VERCEL"] || env["VERCEL_ENV"] || env["NOW_BUILDER"] ? "vercel" : "node-server";
}

export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
      // Anything under a `server/` folder is server-only and must never reach the browser bundle.
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    ...(command === "build" ? [nitro({ preset: buildTarget() })] : []),
    viteReact(),
  ],
  // One year for the server and browser bundles, so year-based copy (footer,
  // years in operation) never differs between SSR and hydration.
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  css: { transformer: "lightningcss" },
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
  },
  server: { host: "::", port: 8080 },
}));
