// Point d'entrée Supabase du robot. À empaqueter avec : npm run robot
import { passage } from './robot.mjs';
const url = Deno.env.get('SUPABASE_URL'), cle = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const rpc = async (fn, args = {}) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: cle, 'Content-Type': 'application/json', ...(cle.startsWith('eyJ') ? { Authorization: `Bearer ${cle}` } : {}) }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn} : ${t}`);
  return t ? JSON.parse(t) : null;
};
const lire = async (u) => {
  const r = await fetch(u, { signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`${new URL(u).host} ${r.status}`);
  return r.json();
};
Deno.serve(async (req) => {
  const c = req.headers.get('x-cle') || '';
  if (!/^[0-9a-f-]{36}$/.test(c) || !await rpc('robot_cle', { p_cle: c })) return new Response('Interdit', { status: 403 });
  let message;
  try { message = await passage({ lire, rpc, attendre: () => new Promise((f) => setTimeout(f, 500)) }); } catch (e) { message = `Erreur : ${e.message}`; }
  await rpc('robot_note', { p_message: message });
  return Response.json({ message });
});
