import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const current = rateBuckets.get(key);

  if (!current || now >= current.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: limit - current.count,
    retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

/**
 * Fetch Metadata check (blocks cross-site non-navigational mutations).
 * Rejects before auth checks to prevent CSRF and timing leaks.
 */
export function verifyFetchMetadata(req: NextRequest): NextResponse | null {
  const site = req.headers.get('sec-fetch-site');
  if (!site) {
    // Allow non-browser / curl / server-to-server calls without Sec-Fetch-Site
    return null;
  }
  if (site === 'same-origin' || site === 'same-site' || site === 'none') {
    return null;
  }

  return NextResponse.json(
    { error: 'Cross-site request blocked by Fetch Metadata policy.' },
    {
      status: 403,
      headers: {
        Vary: 'Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site',
      },
    }
  );
}

export function sanitizeText(value: string, maxLen: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Neutralizes CSV/Excel formula injection (=, +, -, @, tab, CR) and wraps quotes cleanly.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
