import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

const STORE_NAME = "natale2026-likes";
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

const ALLOWED_ORIGINS = new Set([
  "https://sneakers44.github.io",
  "https://samsonite-natale-2026.netlify.app",
  "http://localhost:5173",
]);

function buildHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "cache-control": "no-store",
    vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-methods"] = "GET, POST, OPTIONS";
    headers["access-control-allow-headers"] = "content-type";
  }
  return headers;
}

async function collectTallies(voterId?: string | null) {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const counts: Record<string, number> = {};
  const myLikes: string[] = [];
  let totalVotes = 0;

  for await (const page of store.list({ prefix: "votes/", paginate: true })) {
    for (const blob of page.blobs) {
      const parts = blob.key.split("/");
      if (parts.length !== 3) continue;
      const [, cardId, vId] = parts;
      counts[cardId] = (counts[cardId] || 0) + 1;
      totalVotes += 1;
      if (voterId && vId === voterId) {
        myLikes.push(cardId);
      }
    }
  }

  return { counts, myLikes, totalVotes };
}

export default async (req: Request, _context: Context) => {
  const headers = buildHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  try {
    if (req.method === "GET") {
      const url = new URL(req.url);
      const voterId = url.searchParams.get("voterId");
      const data = await collectTallies(voterId);
      return new Response(JSON.stringify(data), { status: 200, headers });
    }

    if (req.method === "POST") {
      const body = (await req.json()) as {
        cardId?: string;
        voterId?: string;
        liked?: boolean;
      };
      const { cardId, voterId, liked } = body;

      if (
        !cardId ||
        !voterId ||
        typeof liked !== "boolean" ||
        !ID_PATTERN.test(cardId) ||
        !ID_PATTERN.test(voterId)
      ) {
        return new Response(
          JSON.stringify({ error: "Invalid cardId, voterId, or liked flag" }),
          { status: 400, headers }
        );
      }

      const store = getStore({ name: STORE_NAME, consistency: "strong" });
      const key = `votes/${cardId}/${voterId}`;

      if (liked) {
        await store.set(key, "1");
      } else {
        await store.delete(key);
      }

      const data = await collectTallies(voterId);
      return new Response(JSON.stringify(data), { status: 200, headers });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers,
    });
  } catch (err) {
    console.error("Likes API error:", err);
    return new Response(
      JSON.stringify({ error: "Unable to process likes" }),
      { status: 500, headers }
    );
  }
};

export const config: Config = {
  path: "/api/likes",
  method: ["GET", "POST", "OPTIONS"],
};
