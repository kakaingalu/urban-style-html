const API_ORIGIN = 'https://boutique-pos-api.onrender.com';
const BODYLESS_METHODS = new Set(['GET', 'HEAD']);

export async function onRequest({ request }) {
  const incoming = new URL(request.url);
  const apiPath = incoming.pathname.replace(/^\/api(?=\/|$)/, '') || '/';
  const upstreamUrl = new URL(`${apiPath}${incoming.search}`, API_ORIGIN);

  const headers = new Headers(request.headers);
  // This is a server-to-server proxy hop; browser CORS does not apply here.
  headers.delete('origin');
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');
  headers.set('x-forwarded-host', incoming.host);
  headers.set('x-forwarded-proto', incoming.protocol.slice(0, -1));

  const init = { method: request.method, headers, redirect: 'manual' };
  if (!BODYLESS_METHODS.has(request.method)) init.body = request.body;

  try {
    const upstream = await fetch(new Request(upstreamUrl.toString(), init));
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: upstream.headers,
    });
  } catch {
    return Response.json(
      { detail: 'The boutique API is temporarily unavailable. Please try again.' },
      { status: 502 },
    );
  }
}
