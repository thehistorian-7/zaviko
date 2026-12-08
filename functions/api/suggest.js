const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

// Any Zavx site (zavx.pages.dev, zavxfc.pages.dev, zavxai.pages.dev) can POST here
export async function onRequestPost(context) {
  try {
    const { app, message, name } = await context.request.json();
    if (!message || message.trim().length < 2) {
      return Response.json({ ok: false, error: "Message too short" }, { status: 400, headers: CORS_HEADERS });
    }

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id,
      app: (app || "Zavx Hub").slice(0, 30),
      name: (name || "Anonymous").slice(0, 30),
      message: message.trim().slice(0, 500),
      date: new Date().toISOString()
    };

    await context.env.SUGGESTIONS.put(id, JSON.stringify(entry));
    return Response.json({ ok: true }, { headers: CORS_HEADERS });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500, headers: CORS_HEADERS });
  }
}

// Admin Inbox fetch (protected by your secret key)
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get("key") !== "zavxowner") {
    return new Response("Unauthorized", { status: 401, headers: CORS_HEADERS });
  }

  const list = await context.env.SUGGESTIONS.list();
  const items = [];
  for (const k of list.keys) {
    const raw = await context.env.SUGGESTIONS.get(k.name);
    if (raw) items.push(JSON.parse(raw));
  }
  items.sort((a, b) => b.date.localeCompare(a.date));
  return Response.json(items, { headers: CORS_HEADERS });
}

// Optional: Delete a suggestion after you read or build it
export async function onRequestDelete(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get("key") !== "Zizou1") {
    return new Response("Unauthorized", { status: 401, headers: CORS_HEADERS });
  }
  const id = url.searchParams.get("id");
  if (id) await context.env.SUGGESTIONS.delete(id);
  return Response.json({ ok: true }, { headers: CORS_HEADERS });
}
