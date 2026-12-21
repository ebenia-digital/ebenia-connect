export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET")
      return Response.json({service:"ebenia-connect", status:"ok"});
    if (url.pathname !== "/webhook") return new Response("Not found",{status:404});
    if (request.method === "GET") {
      const valid = env.META_VERIFY_TOKEN && url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.META_VERIFY_TOKEN;
      return valid ? new Response(url.searchParams.get("hub.challenge") || "") : new Response("Forbidden",{status:403});
    }
    if (request.method !== "POST") return new Response("Method not allowed",{status:405});
    if (!env.META_APP_SECRET || !env.DB) return new Response("Not configured",{status:503});
    const signature = request.headers.get("x-hub-signature-256") || "";
    if (!/^sha256=[a-f0-9]{64}$/.test(signature)) return new Response("Forbidden",{status:403});
    const raw = await request.arrayBuffer();
    const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(env.META_APP_SECRET),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
    const bytes = Uint8Array.from(signature.slice(7).match(/../g),x=>parseInt(x,16));
    if (!await crypto.subtle.verify("HMAC",key,bytes,raw)) return new Response("Forbidden",{status:403});
    let data;
    try { data = JSON.parse(new TextDecoder().decode(raw)); } catch { return new Response("Invalid JSON",{status:400}); }
    if (data.object !== "whatsapp_business_account") return new Response("OK");
    const statements = [];
    for (const entry of data.entry || []) for (const change of entry.changes || []) {
      const value = change.value || {};
      const phone = value.metadata?.phone_number_id;
      if (!env.TEST_PHONE_NUMBER_ID || phone !== env.TEST_PHONE_NUMBER_ID) continue;
      for (const s of value.statuses || []) {
        if (!s.id || !s.status || !s.timestamp) continue;
        statements.push(env.DB.prepare("INSERT OR IGNORE INTO delivery_events (phone_id,message_id,status,event_time,error_codes) VALUES (?,?,?,?,?)").bind(phone,s.id,s.status,String(s.timestamp),JSON.stringify((s.errors || []).map(e=>e.code))));
      }
    }
    try { if (statements.length) await env.DB.batch(statements); } catch { return new Response("Storage unavailable",{status:503}); }
    return new Response("OK");
  }
};
