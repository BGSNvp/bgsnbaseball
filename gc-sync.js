// GameChanger → BGSN for the controller: copies GameChanger's live inning, count, outs, runners and score
// into this game (baseball/live or softball/live), the same fields the BGSN Stream app copies.
// Team names, colors, logos, tickers and sponsors are never touched.
// GameChanger only answers its own web pages, so the feed comes through the BGSN relay (gc-relay/worker.js).
export const RELAY = 'https://bgsn-gc.PASTE-SUBDOMAIN.workers.dev';

export function eventId(link) {
  const s = String(link || '').trim();
  const m = s.match(/\/schedule\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i) || s.match(/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
  return m ? m[1].toLowerCase() : null;
}

const int = (v, lo, hi, dflt) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt; };

export function toBgsn(json) {
  const s = json && json.situation; if (!s) return null;
  const home = !(json.meta && json.meta.home_away === 'away');
  const team = int(s.scores && s.scores.team, 0, 999, 0), opp = int(s.scores && s.scores.opponent, 0, 999, 0);
  const on = b => !!(s.baserunners && s.baserunners[b] && s.baserunners[b].occupied);
  return {
    inning: int(s.inning, 1, 99, 1), half: s.half === 'bottom' ? 'bot' : 'top',
    balls: int(s.balls, 0, 3, 0), strikes: int(s.strikes, 0, 2, 0), outs: int(s.outs, 0, 2, 0),
    on1: on('first'), on2: on('second'), on3: on('third'),
    homeScore: home ? team : opp, awayScore: home ? opp : team
  };
}

export const summary = f => (f.half === 'bot' ? '▼' : '▲') + f.inning + '  B' + f.balls + ' S' + f.strikes + ' O' + f.outs + '  ' + f.awayScore + '-' + f.homeScore;

// The checks run in a Web Worker: browsers slow down timers in hidden tabs and minimized windows, but not in workers.
const POLLER = `let t = 0, url = '';
onmessage = e => { clearTimeout(t); url = e.data; if (url) tick(); };
async function tick() {
  const mine = url; let msg, wait = 3000;
  try {
    const r = await fetch(mine, { cache: 'no-store' });
    msg = { url: mine, code: r.status, body: r.ok ? await r.json() : null };
    if (!r.ok || (msg.body && msg.body.meta && msg.body.meta.is_stale)) wait = 10000;
  } catch (e) { msg = { url: mine, code: 0 }; wait = 10000; }
  if (mine !== url) return;
  postMessage(msg);
  t = setTimeout(tick, wait);
}`;

// sport: 'baseball' or 'softball'. save(fields) → Promise. onStatus(ok, text).
export function gcSync(sport, save, onStatus) {
  let worker = null, url = '', lastSent = '';
  let device = '';
  try { device = localStorage.getItem('gcDeviceId') || ''; if (!device) { device = crypto.randomUUID(); localStorage.setItem('gcDeviceId', device); } } catch (e) { device = crypto.randomUUID(); }

  function onMsg(e) {
    const { url: from, code, body } = e.data;
    if (from !== url) return;
    if (code === 0) return onStatus(false, 'Can\u2019t reach GameChanger. Check the internet.');
    if (code === 404) return onStatus(false, 'No live count for this game yet.');
    if (code !== 200) return onStatus(false, 'GameChanger answered ' + code + '.');
    if (body.sport !== 'baseball' && body.sport !== 'softball') return onStatus(false, 'Only baseball and softball games can be copied.');
    if (body.sport !== sport) return onStatus(false, 'This is a ' + body.sport + ' game. Use the ' + body.sport + ' controller for it.');
    const f = toBgsn(body);
    if (!f) return onStatus(false, 'No live count for this game yet.');
    const stale = !!(body.meta && body.meta.is_stale);
    const key = JSON.stringify(f), text = 'GC \u2192 BGSN: ' + summary(f) + (stale ? ' (not scored lately)' : '');
    if (key === lastSent) return onStatus(true, text);
    save(f).then(() => { if (from === url) { lastSent = key; onStatus(true, text); } },
      () => { if (from === url) onStatus(false, 'Saving to BGSN failed. Check sign-in.'); });
  }

  return {
    start(link) {
      const id = eventId(link);
      if (!id) { this.stop(); onStatus(false, 'Paste the GameChanger game link first.'); return false; }
      if (!worker) { worker = new Worker(URL.createObjectURL(new Blob([POLLER], { type: 'text/javascript' }))); worker.onmessage = onMsg; }
      url = RELAY + '/situation/' + id + '?d=' + device; lastSent = '';
      onStatus(true, 'Checking GameChanger\u2026');
      worker.postMessage(url);
      return true;
    },
    stop() { url = ''; lastSent = ''; if (worker) worker.postMessage(''); }
  };
}
