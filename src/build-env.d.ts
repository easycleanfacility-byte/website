/** Calendar year of the build, injected by `define` in vite.config.ts and vitest.config.ts. */
declare const __BUILD_YEAR__: number;

interface ImportMetaEnv {
  /** Public site address, e.g. https://www.easycleanfacility.in (see seo.ts). */
  readonly VITE_SITE_URL?: string;
}
