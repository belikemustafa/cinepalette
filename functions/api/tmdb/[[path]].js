// Cloudflare Pages Function — Hardened TMDB API Proxy for CinePalette
// Requires environment variable: TMDB_API_KEY (set in Cloudflare Pages -> Settings -> Environment variables)

const TMDB_API_ORIGIN = 'https://api.themoviedb.org/3';

const ALLOWED_PATHS = [
  /^discover\/movie$/,
  /^search\/movie$/,
  /^movie\/\d{1,10}$/,
  /^movie\/\d{1,10}\/similar$/,
];

const ALLOWED_PARAMS = new Set([
  'page',
  'query',
  'include_adult',
  'with_original_language',
  'sort_by',
  'vote_count.gte',
  'primary_release_date.gte',
  'primary_release_date.lte',
  'with_genres',
  'append_to_response',
  'include_image_language',
]);

const ALLOWED_APPEND = new Set(['images', 'credits']);

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Cache-Control': status >= 200 && status < 300 ? 'public, max-age=300' : 'no-store',
      'Vary': 'Sec-Fetch-Site, Origin',
      ...extraHeaders,
    },
  });
}

export async function onRequest(context) {
  const { request, env, params } = context;

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }

  if (request.url.length > 2048) {
    return jsonResponse({ error: 'Request URI too long' }, 414);
  }

  const incomingUrl = new URL(request.url);

  // Isolate proxy to same-origin navigation & fetches
  const fetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return jsonResponse({ error: 'Cross-site requests are not permitted' }, 403);
  }

  const origin = request.headers.get('Origin');
  if (origin && origin !== incomingUrl.origin) {
    return jsonResponse({ error: 'Cross-origin requests are not permitted' }, 403);
  }

  const apiKey = (env && env.TMDB_API_KEY ? String(env.TMDB_API_KEY) : '').trim();
  if (!apiKey) {
    return jsonResponse({ error: 'TMDB proxy is not configured on server' }, 503);
  }

  const segments = Array.isArray(params?.path) ? params.path : params?.path ? [params.path] : [];
  const cleanPath = segments
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .join('/');

  if (!ALLOWED_PATHS.some((re) => re.test(cleanPath))) {
    return jsonResponse({ error: 'Endpoint not allowed' }, 404);
  }

  const upstreamUrl = new URL(`${TMDB_API_ORIGIN}/${cleanPath}`);
  upstreamUrl.searchParams.set('api_key', apiKey);

  let paramCount = 0;
  for (const [k, v] of incomingUrl.searchParams.entries()) {
    if (++paramCount > 30) {
      return jsonResponse({ error: 'Too many query parameters' }, 400);
    }
    if (!ALLOWED_PARAMS.has(k)) continue;
    const val = String(v).slice(0, 120);
    if (k === 'page') {
      const p = parseInt(val, 10);
      if (Number.isFinite(p) && p >= 1 && p <= 500) {
        upstreamUrl.searchParams.set('page', String(p));
      }
    } else if (k === 'append_to_response') {
      const safe = val
        .split(',')
        .map((x) => x.trim())
        .filter((x) => ALLOWED_APPEND.has(x));
      if (safe.length) upstreamUrl.searchParams.set('append_to_response', safe.join(','));
    } else if (k === 'include_adult') {
      upstreamUrl.searchParams.set('include_adult', 'false');
    } else {
      upstreamUrl.searchParams.set(k, val);
    }
  }

  try {
    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': 0 } },
      signal: AbortSignal.timeout(8000),
    });

    if (!upstreamRes.ok) {
      return jsonResponse({ error: 'Upstream catalog error' }, upstreamRes.status === 404 ? 404 : 502);
    }

    const data = await upstreamRes.text();
    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Cache-Control': 'public, max-age=300',
        'Vary': 'Sec-Fetch-Site, Origin',
      },
    });
  } catch (_) {
    return jsonResponse({ error: 'Failed to reach movie catalog' }, 502);
  }
}
