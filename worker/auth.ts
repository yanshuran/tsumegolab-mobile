import { Hono } from "hono";
export type Env = {
  DB: D1Database;
  OTP_SECRET?: string;
  LOCAL_MAIL_TEST?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
};
const bytes = new TextEncoder();
const hex = (v: ArrayBuffer) =>
  Array.from(new Uint8Array(v), (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
export const hash = async (s: string) =>
  hex(await crypto.subtle.digest("SHA-256", bytes.encode(s)));
async function sign(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, bytes.encode(value)));
}
export async function identity(db: D1Database, token: string) {
  if (!/^(s\.)?[a-f0-9-]{36}$/.test(token)) return null;
  const id = await hash(token);
  if (token.startsWith("s."))
    return db
      .prepare(
        "SELECT a.player,a.email FROM sessions s JOIN accounts a ON a.player=s.player WHERE s.hash=? AND s.expires>?",
      )
      .bind(id, Date.now())
      .first<{ player: string; email: string }>();
  if (
    await db.prepare("SELECT 1 FROM accounts WHERE player=?").bind(id).first()
  )
    return null;
  return { player: id, email: "" };
}
const auth = new Hono<{ Bindings: Env }>();
auth.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  await next();
});
auth.post("/logout", async (c) => {
  const token = c.req.header("Authorization")?.slice(7) || "";
  await c.env.DB.prepare("DELETE FROM sessions WHERE hash=?")
    .bind(await hash(token))
    .run();
  return c.json({ ok: true });
});
auth.post("/:op", async (c) => {
  const {
    DB: db,
    OTP_SECRET: secret,
    MAIL_FROM: from,
    RESEND_API_KEY: key,
  } = c.env;
  const local =
    c.env.LOCAL_MAIL_TEST === "1" &&
    ["localhost", "127.0.0.1"].includes(new URL(c.req.url).hostname);
  const token = c.req.header("Authorization")?.slice(7) || "";
  const who = await identity(db, token);
  if (
    !who ||
    who.email ||
    !(await db
      .prepare("SELECT 1 FROM players WHERE id=?")
      .bind(who.player)
      .first())
  )
    return c.json({ error: "expired" }, 401);
  const body = await c.req.json().catch(() => null);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (
    email.length > 254 ||
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)
  )
    return c.json({ error: "badEmail" }, 400);
  const test = local && email.endsWith("@example.test");
  if (!secret || secret.length < 32 || (!test && (!from || !key)))
    return c.json({ error: "mailSetup" }, 503);
  const guest = who.player,
    now = Date.now(),
    op = c.req.param("op");
  const digest = (code: string) =>
    sign(secret, JSON.stringify([email, guest, code]));
  if (op === "send") {
    const ip = c.req.header("cf-connecting-ip") || "local";
    const limits = [
      ["ip:" + ip, 20],
      ["email:" + email, 5],
    ] as const;
    const checks = await Promise.all(
      limits.map(async ([id, max]) =>
        db
          .prepare(
            "INSERT INTO mail_limits VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET n=CASE WHEN until<=? THEN 1 ELSE n+1 END,until=CASE WHEN until<=? THEN excluded.until ELSE until END WHERE until<=? OR n<?",
          )
          .bind(await sign(secret, id), now + 3600000, now, now, now, max),
      ),
    );
    const results = await db.batch([
      db.prepare("DELETE FROM mail_limits WHERE until<=?").bind(now),
      db.prepare("DELETE FROM challenges WHERE sent<=?").bind(now - 300000),
      db.prepare("DELETE FROM sessions WHERE expires<=?").bind(now),
      ...checks,
    ]);
    if (results.slice(-2).some((r) => !r.meta.changes))
      return c.json({ error: "tooMany" }, 429);
    let n;
    do {
      n = crypto.getRandomValues(new Uint32Array(1))[0];
    } while (n >= 4294000000);
    const code = String(n % 1000000).padStart(6, "0");
    const saved = await db
      .prepare(
        "INSERT INTO challenges VALUES(?,?,?,?,0) ON CONFLICT(email) DO UPDATE SET guest=excluded.guest,digest=excluded.digest,sent=excluded.sent,tries=0 WHERE sent<=?",
      )
      .bind(email, guest, await digest(code), now, now - 60000)
      .run();
    if (!saved.meta.changes) return c.json({ error: "tooMany" }, 429);
    if (test) return c.json({ testCode: code });
    const text =
      [
        "验证码 5 分钟内有效，请勿分享。",
        "驗證碼 5 分鐘內有效，請勿分享。",
        "Expires in 5 minutes. Do not share this code.",
        "有効期限は5分です。コードを共有しないでください。",
        "5분간 유효합니다. 코드를 공유하지 마세요.",
      ][Number(body.lang)] || "Expires in 5 minutes. Do not share.";
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "TsumegoLab · GO ARENA",
        text: "GO ARENA\n\n" + code + "\n\n" + text,
      }),
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    if (!sent?.ok) {
      await db
        .prepare("DELETE FROM challenges WHERE email=? AND sent=?")
        .bind(email, now)
        .run();
      const reason = sent
        ? await sent.json<{ message?: string }>().catch(() => null)
        : null;
      const message = String(reason?.message || "");
      const error = !sent
        ? "mailNetwork"
        : sent.status === 429
          ? "tooMany"
          : sent.status === 403 && /testing emails|own email/i.test(message)
            ? "mailSandbox"
            : sent.status === 403 && /domain/i.test(message)
              ? "mailDomain"
              : sent.status === 401 || sent.status === 403
                ? "mailAccess"
                : "mailFailed";
      console.warn("Mail delivery rejected", sent?.status ?? 0, error);
      return c.json({ error }, 502);
    }
    return c.json({ ok: true });
  }
  if (
    op !== "verify" ||
    typeof body.code !== "string" ||
    !/^\d{6}$/.test(body.code)
  )
    return c.json({ error: "badCode" }, 400);
  const proof = await digest(body.code);
  // Reserve a try and consume the proof on success in one atomic statement.
  const ok = await db
    .prepare(
      "UPDATE challenges SET tries=CASE WHEN digest=? THEN 5 ELSE tries+1 END WHERE email=? AND guest=? AND sent>? AND tries<5 RETURNING digest",
    )
    .bind(proof, email, guest, now - 300000)
    .first<string>("digest");
  if (ok !== proof) return c.json({ error: "badCode" }, 400);
  const session = "s." + crypto.randomUUID();
  const result = await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO accounts VALUES (?,?,?)")
      .bind(email, guest, now),
    db
      .prepare(
        "INSERT INTO sessions SELECT ?,player,? FROM accounts WHERE email=?",
      )
      .bind(await hash(session), now + 30 * 86400000, email),
  ]);
  if (!result[1].meta.changes) return c.json({ error: "expired" }, 409);
  const account = await db
    .prepare("SELECT player FROM accounts WHERE email=?")
    .bind(email)
    .first<string>("player");
  return c.json({
    session,
    linked: account === guest,
    scope: await hash("notebook:" + account),
  });
});
export default auth;
