import test from "node:test";
import assert from "node:assert/strict";
import { fetchSituation } from "../src/gamechanger-client.js";

const EVENT_ID = "bb993877-b7ab-4cfa-9def-a4fe4d03f89e";

const sampleResponse = {
  event_id: EVENT_ID,
  game_status: "live",
  situation: {
    inning: 1,
    half: "top",
    balls: 1,
    strikes: 2,
    outs: 1
  },
  meta: {
    home_away: "home"
  }
};

test("requests the correct GameChanger situation URL", async () => {
  let requestedUrl;

  const mockFetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      json: async () => sampleResponse
    };
  };

  await fetchSituation(EVENT_ID, { fetchImpl: mockFetch });

  assert.equal(
    requestedUrl,
    `https://api.team-manager.gc.com/game-stream-processing/${EVENT_ID}/situation`
  );
});

test("returns valid GameChanger situation data", async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => sampleResponse
  });

  const result = await fetchSituation(EVENT_ID, {
    fetchImpl: mockFetch
  });

  assert.equal(result.event_id, EVENT_ID);
  assert.equal(result.situation.inning, 1);
});

test("rejects an invalid event ID", async () => {
  await assert.rejects(
    fetchSituation("invalid-id"),
    /Invalid GameChanger event ID/
  );
});

test("reports HTTP errors", async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 404
  });

  await assert.rejects(
    fetchSituation(EVENT_ID, { fetchImpl: mockFetch }),
    /HTTP 404/
  );
});

test("rejects an unexpected response", async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({ event_id: "wrong-id" })
  });

  await assert.rejects(
    fetchSituation(EVENT_ID, { fetchImpl: mockFetch }),
    /expected situation format/
  );
});
