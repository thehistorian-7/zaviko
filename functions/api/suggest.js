export async function onRequestPost(context) {
  try {
    const { category, message, name } = await context.request.json();
    if (!message || message.trim().length < 2) {
      return Response.json({ ok: false, error: "Message too short" }, { status: 400 });
    }

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id,
      category: (category || "General / New App Idea").slice(0, 40),
      name: (name || "Anonymous").slice(0, 30),
      message: message.trim().slice(0, 500),
      date: new Date().toISOString()
    };

    await context.env.SUGGESTIONS.put(id, JSON.stringify(entry));
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get("key") !== "zavxowner") {
    return new Response("Unauthorized", { status: 401 });
  }

  const list = await context.env.SUGGESTIONS.list();
  const items = [];
  for (const k of list.keys) {
    const raw = await context.env.SUGGESTIONS.get(k.name);
    if (raw) items.push(JSON.parse(raw));
  }
  items.sort((a, b) => b.date.localeCompare(a.date));
  return Response.json(items);
}

export async function onRequestDelete(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get("key") !== "Prime123") {
    return new Response("Unauthorized", { status: 401 });
  }
  const id = url.searchParams.get("id");
  if (id) await context.env.SUGGESTIONS.delete(id);
  return Response.json({ ok: true });
}
