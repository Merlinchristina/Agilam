const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:']);

/**
 * Validates that a link or asset URL uses a safe relative path or an explicit
 * allowlisted protocol, blocking `javascript:`, `vbscript:`, or `data:` payloads.
 */
export function sanitizeSafeHref(rawUrl: string | null | undefined, fallback = ''): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return fallback;

  // Reject ASCII control characters that browsers strip when parsing protocols
  // eslint-disable-next-line no-control-regex
  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F]/g, '');

  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }

  if (cleaned.startsWith('#')) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return cleaned;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
