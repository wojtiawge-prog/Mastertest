// MasterPlan — powiadomienia push i kalendarz planu (03.12.2026)
// Endpointy: GET /vapid · POST /subscribe · POST /unsubscribe · POST /schedule · POST /timer · POST /cancel
//            POST /test · GET /cal-token · GET /ics?t=… · POST /dispatch (tylko pg_cron, nagłówek x-cron-secret)
// Klucze VAPID generuje funkcja przy pierwszym użyciu i trzyma w public.mp_push_keys (RLS bez polityk = tylko service role).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });

let keysCache: { publicKey: string; privateKey: string; cron: string } | null = null;
async function keys() {
  if (keysCache) return keysCache;
  const { data, error } = await admin.from("mp_push_keys").select("vapid, cron_secret").eq("id", 1).single();
  if (error || !data) throw new Error("keys: " + (error?.message || "brak wiersza"));
  let v = data.vapid as { publicKey: string; privateKey: string } | null;
  if (!v || !v.publicKey) {
    // zapis tylko jeśli nikt nie zdążył wcześniej (wyścig dwóch instancji) — potem czytamy to, co jest w bazie
    const gen = webpush.generateVAPIDKeys();
    const { error: e2 } = await admin.from("mp_push_keys").update({ vapid: gen }).eq("id", 1).is("vapid", null);
    if (e2) throw new Error("keys save: " + e2.message);
    const { data: d2, error: e3 } = await admin.from("mp_push_keys").select("vapid").eq("id", 1).single();
    if (e3 || !d2?.vapid?.publicKey) throw new Error("keys reload failed");
    v = d2.vapid;
  }
  keysCache = { publicKey: v.publicKey, privateKey: v.privateKey, cron: data?.cron_secret || "" };
  webpush.setVapidDetails("mailto:masterplan@users.noreply.github.com", v.publicKey, v.privateKey);
  return keysCache;
}
async function userOf(req: Request) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!t) return null;
  const { data } = await admin.auth.getUser(t);
  return data?.user || null;
}
type Payload = { title: string; body?: string | null; url?: string | null; tag?: string | null };
async function sendTo(userId: string, p: Payload) {
  await keys();
  const { data: subs } = await admin.from("mp_push_subs").select("endpoint, sub").eq("user_id", userId);
  let ok = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification(s.sub, JSON.stringify({ title: p.title, body: p.body || "", url: p.url || "./", tag: p.tag || undefined }), { TTL: 900, urgency: "high" });
      ok++;
      await admin.from("mp_push_subs").update({ last_ok: new Date().toISOString() }).eq("endpoint", s.endpoint);
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from("mp_push_subs").delete().eq("endpoint", s.endpoint);
      else console.error("push fail", code, String((e as Error).message || e).slice(0, 200));
    }
  }
  return ok;
}
async function sendRow(id: number) {
  const { data: r } = await admin.from("mp_push_queue").select("*").eq("id", id).single();
  if (!r || r.sent_at || r.cancelled) return 0;
  const { data: claimed } = await admin.from("mp_push_queue").update({ sent_at: new Date().toISOString() }).eq("id", id).is("sent_at", null).select("id");
  if (!claimed || !claimed.length) return 0;
  return await sendTo(r.user_id, r);
}
const icsEsc = (s: string) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const icsDt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  const path = url.pathname.replace(/^.*\/mp-push/, "") || "/";
  try {
    if (path === "/vapid") return json({ publicKey: (await keys()).publicKey });

    if (path === "/ics") {
      const t = url.searchParams.get("t") || "";
      if (!/^[a-f0-9]{24,64}$/.test(t)) return new Response("not found", { status: 404 });
      const { data } = await admin.from("mp_cal").select("items, updated_at").eq("token", t).single();
      if (!data) return new Response("not found", { status: 404 });
      const now = icsDt(new Date().toISOString());
      const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MasterPlan//Plan dnia//PL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:MasterPlan — plan dnia", "X-WR-TIMEZONE:Europe/Amsterdam", "REFRESH-INTERVAL;VALUE=DURATION:PT15M", "X-PUBLISHED-TTL:PT15M"];
      for (const it of (data.items as Array<{ uid: string; start: string; end: string; title: string; note?: string }>) || []) {
        lines.push("BEGIN:VEVENT", `UID:${it.uid}@masterplan`, `DTSTAMP:${now}`, `DTSTART:${icsDt(it.start)}`, `DTEND:${icsDt(it.end)}`, `SUMMARY:${icsEsc(it.title)}`);
        if (it.note) lines.push(`DESCRIPTION:${icsEsc(it.note)}`);
        lines.push("END:VEVENT");
      }
      lines.push("END:VCALENDAR");
      return new Response(lines.join("\r\n"), { headers: { ...CORS, "content-type": "text/calendar; charset=utf-8", "cache-control": "no-cache" } });
    }

    if (path === "/alarms") {
      // dla Skrótu „MP Alarmy”: tekst HH:MM|etykieta;… na jutro (po 15:00) albo dziś; d=today|tomorrow wymusza dzień
      const t = url.searchParams.get("t") || "";
      if (!/^[a-f0-9]{24,64}$/.test(t)) return new Response("", { status: 404 });
      const { data } = await admin.from("mp_cal").select("alarms").eq("token", t).single();
      if (!data) return new Response("", { status: 404 });
      const loc = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Amsterdam" }));
      const want = url.searchParams.get("d") === "today" ? 0 : url.searchParams.get("d") === "tomorrow" ? 1 : loc.getHours() >= 15 ? 1 : 0;
      loc.setDate(loc.getDate() + want);
      const key = `${loc.getFullYear()}-${String(loc.getMonth() + 1).padStart(2, "0")}-${String(loc.getDate()).padStart(2, "0")}`;
      const txt = String(((data.alarms || {}) as Record<string, string>)[key] || "");
      return new Response(txt, { headers: { ...CORS, "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" } });
    }

    if (path === "/dispatch") {
      const k = await keys();
      if (!k.cron || req.headers.get("x-cron-secret") !== k.cron) return json({ error: "forbidden" }, 403);
      const soon = new Date(Date.now() + 62_000).toISOString();
      const stale = new Date(Date.now() - 30 * 60_000).toISOString();
      const { data: due } = await admin.from("mp_push_queue").select("id, at").is("sent_at", null).eq("cancelled", false).lte("at", soon).gte("at", stale).order("at").limit(50);
      let sent = 0;
      for (const r of due || []) {
        const wait = new Date(r.at).getTime() - Date.now();
        if (wait > 0) await new Promise((res) => setTimeout(res, Math.min(wait, 62_000)));
        sent += await sendRow(r.id);
      }
      await admin.from("mp_push_queue").delete().lt("at", new Date(Date.now() - 3 * 864e5).toISOString());
      return json({ due: (due || []).length, sent });
    }

    const user = await userOf(req);
    if (!user) return json({ error: "unauthorized" }, 401);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

    if (path === "/subscribe") {
      const sub = body.subscription;
      if (!sub || !sub.endpoint || !/^https:\/\//.test(sub.endpoint)) return json({ error: "bad subscription" }, 400);
      await admin.from("mp_push_subs").upsert({ endpoint: sub.endpoint, user_id: user.id, sub, ua: String(body.ua || "").slice(0, 200) });
      return json({ ok: true });
    }
    if (path === "/unsubscribe") {
      if (body.endpoint) await admin.from("mp_push_subs").delete().eq("endpoint", body.endpoint).eq("user_id", user.id);
      return json({ ok: true });
    }
    if (path === "/schedule") {
      const items = Array.isArray(body.items) ? body.items.slice(0, 200) : [];
      const nowIso = new Date().toISOString();
      await admin.from("mp_push_queue").delete().eq("user_id", user.id).eq("kind", "plan").is("sent_at", null).gt("at", nowIso);
      const rows = items.filter((i: Payload & { at: string }) => i && i.at && i.title && new Date(i.at).getTime() > Date.now() && new Date(i.at).getTime() < Date.now() + 3 * 864e5)
        .map((i: Payload & { at: string }) => ({ user_id: user.id, kind: "plan", at: new Date(i.at).toISOString(), title: String(i.title).slice(0, 120), body: String(i.body || "").slice(0, 240), url: i.url ? String(i.url).slice(0, 300) : null, tag: i.tag ? String(i.tag).slice(0, 80) : null }));
      if (rows.length) await admin.from("mp_push_queue").insert(rows);
      if (Array.isArray(body.cal)) {
        const cal = body.cal.slice(0, 400).map((c: { uid: string; start: string; end: string; title: string; note?: string }) => ({ uid: String(c.uid).slice(0, 80), start: c.start, end: c.end, title: String(c.title).slice(0, 160), note: c.note ? String(c.note).slice(0, 300) : undefined }));
        const rec: Record<string, unknown> = { user_id: user.id, items: cal, updated_at: nowIso };
        if (body.alarms && typeof body.alarms === "object") {
          const al: Record<string, string> = {};
          for (const [k, v] of Object.entries(body.alarms as Record<string, string>).slice(0, 4)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) al[k] = String(v).slice(0, 1500);
          rec.alarms = al;
        }
        await admin.from("mp_cal").upsert(rec, { onConflict: "user_id" });
      }
      return json({ ok: true, scheduled: rows.length });
    }
    if (path === "/timer") {
      const sec = Math.max(5, Math.min(3600, Math.round(+body.sec || 0)));
      const at = new Date(Date.now() + sec * 1000).toISOString();
      await admin.from("mp_push_queue").update({ cancelled: true }).eq("user_id", user.id).eq("kind", "timer").is("sent_at", null);
      const { data: row } = await admin.from("mp_push_queue").insert({ user_id: user.id, kind: "timer", at, title: String(body.title || "⏱ Koniec przerwy").slice(0, 120), body: String(body.body || "Wracaj do serii.").slice(0, 240), url: body.url || "./?tab=train", tag: "mp-timer" }).select("id").single();
      if (row && sec <= 140) EdgeRuntime.waitUntil((async () => { await new Promise((r) => setTimeout(r, sec * 1000)); await sendRow(row.id); })());
      return json({ ok: true, id: row?.id, at });
    }
    if (path === "/cancel") {
      await admin.from("mp_push_queue").update({ cancelled: true }).eq("user_id", user.id).eq("kind", body.kind || "timer").is("sent_at", null);
      return json({ ok: true });
    }
    if (path === "/test") {
      const n = await sendTo(user.id, { title: "✅ MasterPlan: powiadomienia działają", body: "Tak będą przychodzić przypomnienia z Planu dnia.", url: "./", tag: "mp-test" });
      return json({ ok: true, devices: n });
    }
    if (path === "/cal-token") {
      let { data } = await admin.from("mp_cal").select("token").eq("user_id", user.id).maybeSingle();
      if (!data) { const r = await admin.from("mp_cal").insert({ user_id: user.id }).select("token").single(); data = r.data; }
      return json({ token: data?.token });
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message || e).slice(0, 200) }, 500);
  }
});
