// Mission Ready sync API (Cloudflare Pages Function).
// Storage: one KV namespace bound as KV. Secrets: MAC_TOKEN and DAD_TOKEN (environment variables).
//   GET  /api/docs/son            list Mac's documents   (Mac or Dad)
//   GET  /api/docs/parent         list Dad's documents   (Mac or Dad)
//   PUT  /api/docs/son/<id>       write Mac's document   (Mac or Dad)
//   PUT  /api/docs/parent/<id>    write Dad's document   (Dad only)

function safeEq(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export function roleOf(request, env) {
  const t = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (safeEq(t, env.DAD_TOKEN)) return 'dad';
  if (safeEq(t, env.MAC_TOKEN)) return 'mac';
  return null;
}
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequest({ request, env, params }) {
  const role = roleOf(request, env);
  if (!role) return json({ error: 'unauthorized' }, 401);
  if (!env.KV) return json({ error: 'KV binding missing' }, 500);

  const parts = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const coll = parts[0];
  const id = parts[1];
  if (coll !== 'son' && coll !== 'parent') return json({ error: 'not found' }, 404);

  if (request.method === 'GET' && !id) {
    const out = [];
    let cursor;
    do {
      const page = await env.KV.list({ prefix: `doc:${coll}:`, cursor });
      for (const k of page.keys) {
        const v = await env.KV.get(k.name);
        if (v) out.push({ id: k.name.slice(`doc:${coll}:`.length), data: JSON.parse(v) });
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return json(out);
  }

  if (!id || !/^[A-Za-z0-9-]{1,40}$/.test(id)) return json({ error: 'bad id' }, 400);

  if (request.method === 'GET') {
    const v = await env.KV.get(`doc:${coll}:${id}`);
    return v ? json(JSON.parse(v)) : json({ error: 'not found' }, 404);
  }

  if (request.method === 'PUT') {
    if (coll === 'parent' && role !== 'dad') return json({ error: 'forbidden' }, 403);
    const text = await request.text();
    if (text.length > 900000) return json({ error: 'too large' }, 413);
    try { JSON.parse(text); } catch (e) { return json({ error: 'bad json' }, 400); }
    await env.KV.put(`doc:${coll}:${id}`, text);
    return json({ ok: true });
  }

  return json({ error: 'method not allowed' }, 405);
}
