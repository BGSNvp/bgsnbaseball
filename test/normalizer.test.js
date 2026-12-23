import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeSituation } from '../src/normalizer.js';
import { assessFreshness } from '../src/freshness.js';

const fixture = JSON.parse(await readFile(new URL('./fixture-situation.json', import.meta.url), 'utf8'));

test('maps the supplied GameChanger sample to BGSN fields', () => {
  const result = normalizeSituation(fixture);
  assert.deepEqual({
    homeScore: result.homeScore, awayScore: result.awayScore,
    inning: result.inning, half: result.half,
    balls: result.balls, strikes: result.strikes, outs: result.outs,
    on1: result.on1, on2: result.on2, on3: result.on3,
    battingTeam: result.battingTeam
  }, {
    homeScore: 0, awayScore: 1, inning: 1, half: 'top',
    balls: 1, strikes: 2, outs: 1,
    on1: false, on2: false, on3: false, battingTeam: 'away'
  });
});

test('maps scores correctly when the GameChanger team is away', () => {
  const payload = structuredClone(fixture);
  payload.meta.home_away = 'away';
  payload.situation.scores = { team: 4, opponent: 2 };
  payload.situation.at_bat = 'team';
  const result = normalizeSituation(payload);
  assert.equal(result.awayScore, 4);
  assert.equal(result.homeScore, 2);
  assert.equal(result.battingTeam, 'away');
});

test('normalizes bottom half to BGSN bot', () => {
  const payload = structuredClone(fixture);
  payload.situation.half = 'bottom';
  assert.equal(normalizeSituation(payload).half, 'bot');
});

test('flags stale or delayed data without discarding the scoreboard', () => {
  const result = normalizeSituation(fixture);
  const health = assessFreshness(result);
  assert.equal(result.awayScore, 1);
  assert.equal(health.fresh, false);
  assert.match(health.warning, /hasn’t been scored/i);
});

test('rejects missing home/away mapping instead of guessing', () => {
  const payload = structuredClone(fixture);
  delete payload.meta.home_away;
  assert.throws(() => normalizeSituation(payload), /meta.home_away/);
});
