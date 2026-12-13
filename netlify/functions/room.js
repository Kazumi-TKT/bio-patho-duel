/* =====================================================================
 * netlify/functions/room.js
 * 友達とのオンライン対戦のための「中継役」
 * ---------------------------------------------------------------------
 * 2台のスマホは直接つながれないため、Netlify上のこの関数が
 * 部屋の管理と、お互いの行動の受け渡しをします。
 *
 * 保存先は Netlify Blobs（Netlifyが用意している小さなデータ置き場）です。
 * 保存するのは「どのカードをどの順に使ったか」という行動の記録だけで、
 * 個人情報は保存しません。部屋は一定時間で自動的に消えます。
 *
 * 呼び出し方：POST /api/room  に JSON を送ります。
 *   { op: "create", deck: [...], name: "..." }
 *   { op: "join",   code: "1234", deck: [...], name: "..." }
 *   { op: "poll",   code: "1234", token: "...", role: "h"|"g" }
 *   { op: "post",   code: "1234", token: "...", role: "h"|"g", items: [...] }
 *   { op: "leave",  code: "1234", token: "...", role: "h"|"g" }
 * ===================================================================== */
import { getStore } from "@netlify/blobs";

const ROOM_TTL_MS = 60 * 60 * 1000;   // 部屋の寿命（1時間）
const SEEN_TIMEOUT_MS = 60 * 1000;    // 相手が60秒応答しなければ切断とみなす

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function token() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

function code4() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, "0");
}

function expired(meta) {
  return !meta || (Date.now() - (meta.createdAt || 0)) > ROOM_TTL_MS;
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "POSTで呼び出してください" }, 405);

  let body;
  try { body = await req.json(); } catch (e) { return json({ error: "JSONが読めません" }, 400); }

  const store = getStore("bpd-rooms");
  const op = body.op;

  const metaKey = (c) => `meta/${c}`;
  const actsKey = (c, r) => `acts/${c}/${r}`;
  const seenKey = (c, r) => `seen/${c}/${r}`;

  try {
    /* ---------- 部屋を作る ---------- */
    if (op === "create") {
      if (!Array.isArray(body.deck) || body.deck.length !== 20) {
        return json({ error: "デッキは20枚ちょうどにしてください" }, 400);
      }
      let code = null;
      for (let i = 0; i < 25; i++) {
        const c = code4();
        const cur = await store.get(metaKey(c), { type: "json" });
        if (!cur || expired(cur)) { code = c; break; }
      }
      if (!code) return json({ error: "いま部屋がいっぱいです。少し待ってからやり直してください" }, 503);

      const hostToken = token();
      const meta = {
        code,
        createdAt: Date.now(),
        seed: Math.floor(Math.random() * 2147483647),
        first: Math.random() < 0.5 ? 0 : 1,   // 0=部屋を作った人が先攻
        hostToken,
        hostName: String(body.name || "プレイヤー1").slice(0, 12),
        hostDeck: body.deck,
        guestToken: null,
        guestName: null,
        guestDeck: null,
        status: "waiting"
      };
      await store.setJSON(metaKey(code), meta);
      await store.setJSON(actsKey(code, "h"), { items: [] });
      await store.setJSON(actsKey(code, "g"), { items: [] });
      await store.setJSON(seenKey(code, "h"), { at: Date.now() });
      return json({ ok: true, code, token: hostToken, role: "h", seed: meta.seed, first: meta.first });
    }

    /* ---------- 部屋に入る ---------- */
    if (op === "join") {
      const code = String(body.code || "").trim();
      if (!/^\d{4}$/.test(code)) return json({ error: "4桁の番号を入れてください" }, 400);
      if (!Array.isArray(body.deck) || body.deck.length !== 20) {
        return json({ error: "デッキは20枚ちょうどにしてください" }, 400);
      }
      const meta = await store.get(metaKey(code), { type: "json" });
      if (expired(meta)) return json({ error: "その番号の部屋は見つかりません" }, 404);
      if (meta.guestToken) return json({ error: "その部屋はすでに2人そろっています" }, 409);

      meta.guestToken = token();
      meta.guestName = String(body.name || "プレイヤー2").slice(0, 12);
      meta.guestDeck = body.deck;
      meta.status = "playing";
      await store.setJSON(metaKey(code), meta);
      await store.setJSON(seenKey(code, "g"), { at: Date.now() });
      return json({
        ok: true, code, token: meta.guestToken, role: "g",
        seed: meta.seed, first: meta.first,
        hostName: meta.hostName, hostDeck: meta.hostDeck, guestDeck: meta.guestDeck
      });
    }

    /* ---------- 以下は合言葉（token）の確認が必要 ---------- */
    const code = String(body.code || "").trim();
    const role = body.role === "g" ? "g" : "h";
    const other = role === "h" ? "g" : "h";
    if (!/^\d{4}$/.test(code)) return json({ error: "番号が正しくありません" }, 400);

    const meta = await store.get(metaKey(code), { type: "json" });
    if (expired(meta)) return json({ error: "部屋が見つからないか、時間切れです", gone: true }, 404);
    const want = role === "h" ? meta.hostToken : meta.guestToken;
    if (!want || want !== body.token) return json({ error: "この部屋の参加者ではありません" }, 403);

    /* ---------- 自分の行動を送る ---------- */
    if (op === "post") {
      const items = Array.isArray(body.items) ? body.items.slice(0, 400) : [];
      await store.setJSON(actsKey(code, role), { items });
      await store.setJSON(seenKey(code, role), { at: Date.now() });
      return json({ ok: true });
    }

    /* ---------- 相手の行動を受け取る ---------- */
    if (op === "poll") {
      await store.setJSON(seenKey(code, role), { at: Date.now() });
      const since = Math.max(0, parseInt(body.since, 10) || 0);
      const acts = (await store.get(actsKey(code, other), { type: "json" })) || { items: [] };
      const seen = (await store.get(seenKey(code, other), { type: "json" })) || null;
      const joined = !!meta.guestToken;
      const oppGone = joined && seen && (Date.now() - seen.at) > SEEN_TIMEOUT_MS;
      return json({
        ok: true,
        status: meta.status,
        joined,
        oppName: role === "h" ? meta.guestName : meta.hostName,
        oppDeck: role === "h" ? meta.guestDeck : meta.hostDeck,
        items: acts.items.slice(since),
        total: acts.items.length,
        oppGone: !!oppGone
      });
    }

    /* ---------- 退出する ---------- */
    if (op === "leave") {
      meta.status = "closed";
      await store.setJSON(metaKey(code), meta);
      return json({ ok: true });
    }

    return json({ error: "op が正しくありません" }, 400);
  } catch (e) {
    return json({ error: "サーバー側でエラーが起きました", detail: String(e && e.message || e) }, 500);
  }
};

export const config = { path: "/api/room" };
