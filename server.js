import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";

import {
  createCloudReceiverState,
  receiveCloudUpdate,
  getCloudReceiverStatus,
  getCloudScoreboard
} from "./src/cloud-receiver.js";

const PORT = process.env.PORT || 3000;
const RECEIVER_TOKEN = process.env.BGSN_RECEIVER_TOKEN;

let receiverState = createCloudReceiverState();

function authorized(request) {
  const supplied = request.headers.authorization || "";

  if (!RECEIVER_TOKEN || !supplied.startsWith("Bearer ")) {
    return false;
  }

  const token = Buffer.from(supplied.slice(7));
  const expected = Buffer.from(RECEIVER_TOKEN);

  return token.length === expected.length &&
    timingSafeEqual(token, expected);
}

const server = createServer(async (request, response) => {
  response.setHeader("Content-Type", "application/json");

  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200);
    response.end(JSON.stringify({ status: "online" }));
    return;
  }

  if (request.method !== "POST" || request.url !== "/game-update") {
    response.writeHead(404);
    response.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  if (!authorized(request)) {
    response.writeHead(401);
    response.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }

  try {
    let body = "";

    for await (const chunk of request) {
      body += chunk;

      if (body.length > 65536) {
        response.writeHead(413);
        response.end(JSON.stringify({ error: "Payload too large" }));
        return;
      }
    }

    const payload = JSON.parse(body);

    receiverState = receiveCloudUpdate(
      receiverState,
      payload
    );

    response.writeHead(200);
    response.end(JSON.stringify({
      success: true,
      status: getCloudReceiverStatus(receiverState),
      scoreboard: getCloudScoreboard(receiverState)
    }));

  } catch (error) {
    response.writeHead(400);
    response.end(JSON.stringify({
      error: error.message
    }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`BGSN receiver listening on port ${PORT}`);
});
