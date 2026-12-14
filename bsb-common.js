// Helpers shared by the baseball overlay and controller.
export const DEFAULTS = {
  homeName: 'HOME', awayName: 'AWAY', homeColor: '#1a6fc4', awayColor: '#c41a1a',
  homeLogo: '', awayLogo: '', homeLogoZoom: 1, awayLogoZoom: 1,
  homeLogoX: 0, awayLogoX: 0, homeLogoY: 0, awayLogoY: 0, homeLogoFlip: false, awayLogoFlip: false,
  homeNameX: 0, awayNameX: 0, homeNameY: 0, awayNameY: 0, nameSize: 34,
  homeScore: 0, awayScore: 0,
  inning: 1, half: 'top', balls: 0, strikes: 0, outs: 0, on1: false, on2: false, on3: false, final: false,
  sponsor: '', presentedBy: true, barCenterNames: false, barSponsorTop: false, layout: 'corner', visible: true,
  ticker1: 'Welcome to BGSN Sports Network | Follow us for live coverage every game day',
  ticker2: 'Welcome to BGSN Sports Network | Follow us for live coverage every game day',
  ticker1On: true, ticker2On: true, tickerSpeed1: 35, tickerSpeed2: 33,
  tickerShift1: 0, tickerShift2: 0, tickerSize1: 38, tickerSize2: 38,
  bugScale: 1, bugX: 0, bugY: 0, spot: 'bl', barSpot: 'bottom'
};

// Team name nudge for the layout on screen. Bar has its own per-team values (barHomeNameX, ...);
// until one is set, Bar uses the Corner value (X is 0 when Center names is ON).
export function nameKey(d, t, axis) {
  return d.layout === 'bar' ? 'bar' + t[0].toUpperCase() + t.slice(1) + 'Name' + axis : t + 'Name' + axis;
}
export function nameOffset(d, t, axis) {
  const v = d[nameKey(d, t, axis)];
  if (v !== undefined && v !== null && v !== '') return Number(v) || 0;
  return axis === 'X' && d.barCenterNames === true ? 0 : Number(d[t + 'Name' + axis]) || 0;
}

// Bar keeps its own copy of each look setting (barHomeLogoX, barHomeLogoZoom, barHomeLogoFlip, barNameSize, barBugY, ...).
// Until one is set, Bar uses the Corner value, so nothing moves until it is changed in Bar.
export function viewKey(d, k) { return d.layout === 'bar' ? 'bar' + k[0].toUpperCase() + k.slice(1) : k; }
export function viewVal(d, k) {
  const v = d[viewKey(d, k)];
  return v !== undefined && v !== null && v !== '' ? v : d[k];
}
// Scoreboard size: Bar used to ignore it, so Bar starts at 100% instead of the Corner size.
export function bugScaleOf(d) {
  const v = Number(d.layout === 'bar' ? d.barBugScale : d.bugScale);
  return v >= 0.5 && v <= 2 ? v : 1;
}

export function withDefaults(d) { return Object.assign({}, DEFAULTS, d || {}); }

// "#3 TROJANS" or "TROJANS #3" -> gold "3" (no #), rest white. Built with DOM nodes (no innerHTML).
// Spaces before/after the name are kept around it (the overlay shows them with white-space: pre).
export function setRankText(el, txt) {
  txt = String(txt || '');
  const [, lead, core, trail] = txt.match(/^(\s*)([\s\S]*?)(\s*)$/);
  el.textContent = '';
  const addText = t => { if (t) el.appendChild(document.createTextNode(t)); };
  const addRank = n => { const s = document.createElement('span'); s.className = 'rank'; s.textContent = n; el.appendChild(s); };
  addText(lead);
  let m = core.match(/^#(\d+)\s+(.*)$/);
  if (m) { addRank(m[1]); addText('\u00a0' + m[2]); }
  else if ((m = core.match(/^(.*\S)\s+#(\d+)$/))) { addText(m[1] + '\u00a0'); addRank(m[2]); }
  else addText(core || (lead || trail ? '' : '\u00a0'));
  addText(trail);
}

// ─── Game rules (pure: take the game, return only the fields that change) ───
const COUNT0 = { balls: 0, strikes: 0 };
const BASES0 = { on1: false, on2: false, on3: false };
export const batting = d => d.half === 'bot' ? 'home' : 'away';

// After the 3rd out the next half-inning starts by itself: bases empty, count and outs 0.
export function nextHalf(d) {
  return d.half === 'top'
    ? { half: 'bot', outs: 0, ...COUNT0, ...BASES0, final: false }
    : { half: 'top', inning: Math.min(99, (Number(d.inning) || 1) + 1), outs: 0, ...COUNT0, ...BASES0, final: false };
}
export function prevHalf(d) {
  if (d.half === 'bot') return { half: 'top', outs: 0, ...COUNT0, ...BASES0, final: false };
  if ((Number(d.inning) || 1) <= 1) return {};
  return { half: 'bot', inning: (Number(d.inning) || 1) - 1, outs: 0, ...COUNT0, ...BASES0, final: false };
}
export function out(d) {
  const o = (Number(d.outs) || 0) + 1;
  return o >= 3 ? nextHalf(d) : { outs: o, ...COUNT0 };
}
// Walk: the batter takes 1st and only forced runners move up; with the bases loaded a run scores.
export function walk(d) {
  const ch = { ...COUNT0, on1: true };
  if (d.on1) { ch.on2 = true; if (d.on2) { ch.on3 = true; if (d.on3) { const t = batting(d) + 'Score'; ch[t] = Math.min(999, (Number(d[t]) || 0) + 1); } } }
  return ch;
}
export function ball(d) {
  const b = (Number(d.balls) || 0) + 1;
  return b >= 4 ? walk(d) : { balls: b };
}
export function strike(d) {
  const s = (Number(d.strikes) || 0) + 1;
  return s >= 3 ? out(d) : { strikes: s };
}
// A foul is a strike, except it never makes the 3rd strike
export function foul(d) {
  const s = Number(d.strikes) || 0;
  return s < 2 ? { strikes: s + 1 } : {};
}
export const newBatter = () => ({ ...COUNT0 });
export const inningLabel = d => d.final ? 'FINAL' : (d.half === 'bot' ? '\u25bc' : '\u25b2') + ' ' + (Number(d.inning) || 1);
