const sites = ['https://yarechat.borna-rahmani.workers.dev','https://yarechat.pages.dev'];
const schema = "CREATE TABLE IF NOT EXISTS logins (id INTEGER PRIMARY KEY, full_name TEXT NOT NULL, campus TEXT NOT NULL, ip TEXT NOT NULL, tehran_time TEXT NOT NULL DEFAULT (datetime('now','+03:30')), utc_time TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)";
let initialized = false;
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin');
    const url = new URL(req.url);
    const headers = {'Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
    const reply = (status) => new Response(null,{status,headers});
    if (url.pathname !== '/entry' || url.search) return reply(404);
    if (!sites.includes(origin)) return reply(403);
    headers['Access-Control-Allow-Origin'] = origin;
    if (req.method === 'OPTIONS') return reply(204);
    if (req.method !== 'POST') return reply(405);
    if (req.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415);
    if (!(Number(req.headers.get('Content-Length')) <= 2048)) return reply(413);
    const ip = req.headers.get('CF-Connecting-IP');
    if (!ip) return reply(400);
    let data;
    try { data = await req.json(); } catch { return reply(400); }
    const clean = v => typeof v === 'string' ? v.trim().replace(/\s+/g,' ') : '';
    const name = clean(data?.name);
    const campus = clean(data?.campus);
    if (data?.notice !== true || name.length>90 || !/^[\p{L}][\p{L}\p{M}‌ .’'-]* [\p{L}][\p{L}\p{M}‌ .’'-]*$/u.test(name) || !/^[\p{L}\p{M}\p{N}‌ ()،.،–—-]{3,160}$/u.test(campus)) return reply(422);
    try {
      if (!initialized) {
        await env.DB.prepare(schema).run();
        await env.DB.prepare('CREATE INDEX IF NOT EXISTS recent_entries ON logins(ip,utc_time)').run();
        initialized = true;
      }
      const result = await env.DB.prepare("INSERT INTO logins (full_name,campus,ip) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM logins WHERE ip=? AND utc_time>=datetime('now','-1 minute'))<120").bind(name,campus,ip,ip).run();
      return reply(result.meta.changes ? 201 : 429);
    } catch { return reply(503); }
  }
};
