// Load .env for server code. `vite dev` only exposes VITE_* values, and `npm start` runs
// plain Node, so server settings (DATA_DIR, SMTP_*) are read here. Values already set in
// the real environment win, so hosting dashboards can override the file.
try {
  process.loadEnvFile?.();
} catch {
  /* no .env file: use the environment as is */
}

export {};
