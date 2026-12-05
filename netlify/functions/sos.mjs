export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let text = "";
  try {
    ({ text } = await req.json());
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (typeof text !== "string" || !text.trim() || text.length > 1000) {
    return new Response("Bad request", { status: 400 });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return new Response(JSON.stringify({ ok: false }), { status: 500 });
  }

  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });

  return new Response(JSON.stringify({ ok: r.ok }), {
    status: r.ok ? 200 : 502,
    headers: { "Content-Type": "application/json" },
  });
};

export const config = { path: "/api/sos" };