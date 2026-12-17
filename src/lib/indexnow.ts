const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com').replace(/\/$/, '');
const SITE_HOST = new URL(SITE_URL).host;

export const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY?.trim() || '7c4e9a2f1b8d40e6a3c5f9b2d1e8a4c7';

/**
 * Submits one or more updated URLs to the shared IndexNow endpoint.
 * Fire-and-forget safe: skips in development/localhost and never throws.
 */
export async function pingIndexNow(paths: string[]): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  const urlList = Array.from(
    new Set(
      paths
        .filter(Boolean)
        .map((p) => (p.startsWith('http://') || p.startsWith('https://') ? p : `${SITE_URL}${p.startsWith('/') ? '' : '/'}${p}`))
    )
  );

  if (urlList.length === 0) return false;

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: SITE_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
