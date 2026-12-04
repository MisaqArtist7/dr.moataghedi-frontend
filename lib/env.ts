const DEFAULT_API_URL = "http://localhost:4000/api/v1";
const DEFAULT_SITE_URL = "http://localhost:3000";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export const env = {
  /** Public backend API base URL (accessible in browser & server) */
  apiUrl: stripTrailingSlash(
    process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL
  ),

  /** Public frontend site URL (for SEO metadata, canonical links, OG tags) */
  siteUrl: stripTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
  ),

  /** Environment label: development | staging | production */
  appEnv: (process.env.NEXT_PUBLIC_APP_ENV || "development") as
    | "development"
    | "staging"
    | "production",

  /**
   * Server-only API URL (useful when frontend & backend run inside Docker/private network).
   * Falls back to `NEXT_PUBLIC_API_URL` if unset.
   */
  getServerApiUrl(): string {
    return stripTrailingSlash(
      process.env.INTERNAL_API_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        DEFAULT_API_URL
    );
  },
} as const;
