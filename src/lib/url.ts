/**
 * Validates that a URL uses a safe protocol (http/https only).
 * Returns the URL if valid, null otherwise.
 */
export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (["http:", "https:"].includes(parsed.protocol)) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}
