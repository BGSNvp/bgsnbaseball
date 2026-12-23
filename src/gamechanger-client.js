const API_BASE = "https://api.team-manager.gc.com/game-stream-processing";

/** Fetch GameChanger situation data without browser session credentials. */
export async function fetchSituation(eventId, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  if (typeof eventId !== "string" || !/^[0-9a-f-]{36}$/i.test(eventId)) {
    throw new Error("Invalid GameChanger event ID");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${API_BASE}/${eventId}/situation`;

    const response = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`GameChanger returned HTTP ${response.status}`);
    }

    const payload = await response.json();

    if (!payload || payload.event_id !== eventId || !payload.situation || !payload.meta) {
      throw new Error("GameChanger response did not match the expected situation format");
    }

    return payload;
  } finally {
    clearTimeout(timer);
  }
}
