import { roleOf } from './docs/[[path]].js';

export async function onRequest({ request, env }) {
  const role = roleOf(request, env);
  if (!role) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify({ role }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
