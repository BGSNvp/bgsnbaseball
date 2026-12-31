// BGSN GameChanger relay (Cloudflare Worker).
// GameChanger's live-count feed only answers web pages on web.gc.com, so the BGSN controller asks here instead.
// It passes on one thing only: GET /situation/<game id> → GameChanger's live situation for that game.
const GC = 'https://api.team-manager.gc.com/game-stream-processing/';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const allowed = o => o === 'https://bgsnvp.github.io' || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const cors = allowed(origin) ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : { 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/situation\/([^/]+)$/);
    if (req.method !== 'GET' || !m || !UUID.test(m[1])) return new Response('Not found', { status: 404, headers: cors });
    if (!allowed(origin)) return new Response('Only the BGSN controller can use this', { status: 403, headers: cors });
    const device = UUID.test(url.searchParams.get('d') || '') ? url.searchParams.get('d') : crypto.randomUUID();
    let r;
    try {
      r = await fetch(GC + m[1] + '/situation', { headers: {
        'Accept': 'application/vnd.gc.com.game_live_situation+json; version=0.0.0',
        'gc-statsig-device-stable-id': device
      } });
    } catch (e) {
      return new Response('GameChanger did not answer', { status: 502, headers: cors });
    }
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }
};
