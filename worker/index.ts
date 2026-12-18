import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  player,
  rotate,
  rankIndex,
  ready,
  exam,
  bots,
  plan,
  finish,
  rate,
  sum,
  review,
  rewardBuy,
  type Player,
  type Game,
  type Answer,
  type Board,
  type Mode,
} from "../shared/game";
import { best, decide } from "../shared/board";

import auth, { identity, type Env } from "./auth";
const app = new Hono<{ Bindings: Env }>();
app.use(
  "/api/*",
  cors({
    origin: [
      "capacitor://localhost",
      "https://localhost",
      "http://127.0.0.1:5173",
      "http://localhost:5173",
    ],
  }),
);
app.route("/api/auth", auth);
// Clients submit only fixed-size RGB pixels. Build a top-down 24-bit BMP
// here so uploaded files, metadata and active content are never served.
app.get("/api/portrait/:key", async (c) => {
  const pixels = await c.env.DB.prepare(
    "SELECT pixels FROM portraits WHERE key=?",
  )
    .bind(c.req.param("key"))
    .first<string>("pixels");
  if (!pixels) return c.notFound();
  const raw = atob(pixels),
    bytes = new Uint8Array(54 + raw.length),
    view = new DataView(bytes.buffer);
  bytes.set([66, 77]);
  view.setUint32(2, bytes.length, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, 96, true);
  view.setInt32(22, -96, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  for (let i = 0; i < raw.length; i += 3) {
    bytes[54 + i] = raw.charCodeAt(i + 2);
    bytes[55 + i] = raw.charCodeAt(i + 1);
    bytes[56 + i] = raw.charCodeAt(i);
  }
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/bmp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
});
type Puzzle = {
  id: number;
  r: number;
  cat: string;
  board: string;
  tree: string;
};
async function get(db: D1Database, q: number) {
  const row = await db
    .prepare("SELECT * FROM puzzles WHERE id=?")
    .bind(q)
    .first<Puzzle>();
  if (!row) throw Error("empty");
  return {
    board: JSON.parse(row.board) as Board,
    tree: JSON.parse(row.tree) as Answer,
    r: row.r,
    cat: row.cat,
  };
}
const clamp = (n: number) => Math.max(0, Math.min(21, n));
async function choose(
  db: D1Database,
  user: string,
  g: Game,
  p: Player,
  taken: number[] = [],
  pos = g.items.length,
) {
  const r = g.mode === "place" ? rankIndex(p.skill.rating) : g.pool[pos];
  const rows = await db
    .prepare(
      "SELECT id, EXISTS(SELECT 1 FROM seen WHERE player=? AND q=puzzles.id) AS used FROM puzzles WHERE r=? ORDER BY id",
    )
    .bind(user, r)
    .all<{ id: number; used: number }>();
  const eligible = rows.results.filter(
    (x) => !g.items.some((it) => it.id === x.id) && !taken.includes(x.id),
  );
  const fresh = eligible.filter((x) => !x.used);
  const reserve = g.mode !== "exam" && r > p.cert ? exam(r)[0] : 0;
  let pool = fresh.length > reserve ? fresh : eligible.filter((x) => x.used);
  if (g.mode === "place" && fresh.length <= reserve) {
    // Keep enough unseen questions for a future exam, even in the sparse 7D pool.
    const alternate = await db
      .prepare(
        `SELECT id FROM puzzles WHERE r<>? AND r<21
 AND NOT EXISTS(SELECT 1 FROM seen WHERE player=? AND q=puzzles.id)
${taken.length ? ` AND id NOT IN (${taken.map(() => "?").join(",")})` : ""}
 ORDER BY abs(r-?),random() LIMIT 1`,
      )
      .bind(r, user, ...taken, r)
      .first<{ id: number }>();
    if (!alternate) throw Error("empty");
    pool = [{ id: alternate.id, used: 0 }];
  }
  if (!pool.length && g.mode !== "exam") pool = eligible;
  if (!pool.length) throw Error("empty");
  const q = pool[Math.floor(Math.random() * pool.length)];
  g.q = q.id;
  g.fresh = !q.used;
  g.line = [];
}
async function start(
  db: D1Database,
  user: string,
  p: Player,
  mode: Mode,
  bot: number,
  startRank: number,
) {
  if (
    !["place", "ai", "practice", "exam"].includes(mode) ||
    !Number.isInteger(bot) ||
    !bots[bot]
  )
    throw Error("invalid");
  if (mode === "exam" && !ready(p)) throw Error("locked");
  if (mode === "place") {
    if (p.rated >= 30 || p.placed || ![0, 5, 10, 15].includes(startRank))
      throw Error("locked");
    if (!p.rated) p.skill.rating = 600 + 100 * startRank;
  }
  const target =
    mode === "exam"
      ? p.cert + 1
      : mode === "ai"
        ? bots[bot].r
        : rankIndex(p.skill.rating);
  const [count, goal] = mode === "exam" ? exam(target) : [10, 0];
  if (mode === "exam") {
    const n = await db
      .prepare(
        "SELECT COUNT(*) AS n FROM puzzles WHERE r=? AND NOT EXISTS(SELECT 1 FROM seen WHERE player=? AND q=puzzles.id)",
      )
      .bind(target, user)
      .first<number>("n");
    if (!n || n < count) throw Error("empty");
  }
  const pool =
    mode === "exam"
      ? Array(count).fill(target)
      : [0, -1, 0, 1, -2, 0, 2, -1, 1, 0].map((d) => clamp(target + d));
  const g: Game = {
    mode,
    bot,
    target,
    count,
    goal,
    id: crypto.randomUUID(),
    start: 0,
    end: 0,
    plan: mode === "ai" ? plan(bot, pool) : [],
    seed: p.skill.rating,
    items: [],
    q: 0,
    line: [],
    fresh: false,
    pool,
  };
  if (mode === "place") await choose(db, user, g, p);
  else {
    const pre: number[] = [];
    for (let k = 0; k < count; k++) {
      await choose(db, user, g, p, pre, k);
      pre.push(g.q);
    }
    const preFresh: boolean[] = [];
    for (const id of pre) {
      const used = await db
        .prepare("SELECT EXISTS(SELECT 1 FROM seen WHERE player=? AND q=?) e")
        .bind(user, id)
        .first<number>("e");
      preFresh.push(!used);
    }
    g.pre = pre;
    g.preFresh = preFresh;
    g.q = pre[0];
    g.fresh = preFresh[0];
    g.line = [];
  }
  g.start = Date.now();
  g.end =
    g.start +
    (mode === "ai" ? 90000 : mode === "practice" ? 3600000 : count * 30000);
  p.game = g;
}
async function applyLines(
  db: D1Database,
  user: string,
  p: Player,
  g: Game,
  lines: unknown,
  now: number,
  ops: D1PreparedStatement[],
  rev: number,
) {
  if (!Array.isArray(lines) || lines.length > g.count) throw Error("invalid");
  const start = g.items.length;
  for (let pos = start; pos < g.count && pos < lines.length; pos++) {
    const raw = lines[pos];
    if (
      !Array.isArray(raw) ||
      raw.length > 200 ||
      raw.some((x) => typeof x !== "string" || !/^[a-s]{2}$/.test(x))
    )
      throw Error("invalid");
    const qid = g.pre?.[pos] ?? (pos === start ? g.q : 0);
    if (!qid) throw Error("invalid");
    const q = await get(db, qid);
    let nextLine: string[] = [];
    let done = false,
      ok = false,
      variation = false;
    if (raw.length > 0) {
      let local: string[] = [];
      let steps = 0;
      while (!done && steps++ < 400) {
        const mv = raw[local.length];
        if (typeof mv !== "string") throw Error("invalid");
        const step = decide(q.board, q.tree, local, mv);
        if (
          step.line.length > raw.length ||
          step.line.some((x, i) => raw[i] !== x)
        )
          throw Error("invalid");
        local = step.line;
        if (step.done) {
          done = true;
          ok = !!step.ok;
          variation = !!step.variation;
          nextLine = local;
        } else if (local.length >= raw.length) throw Error("invalid");
      }
      if (!done || local.length !== raw.length) throw Error("invalid");
    }
    g.line = nextLine;
    const item = {
      id: qid,
      cat: q.cat,
      r: q.r,
      ok,
      variation,
      line: g.line,
      scored:
        !!g.line.length && g.fresh && ["ai", "place"].includes(g.mode),
    };
    g.items.push(item);
    rate(p, item, now);
    ops.push(
      db
        .prepare(
          "INSERT OR IGNORE INTO seen SELECT id,? FROM players WHERE id=? AND rev=?",
        )
        .bind(qid, user, rev),
    );
    if (g.items.length === g.count) {
      finish(p, g, now);
      return;
    }
    if (g.pre) {
      const ni = g.items.length;
      g.q = g.pre[ni];
      g.fresh = g.preFresh?.[ni] ?? false;
      g.line = [];
    }
  }
}
async function snapshot(db: D1Database, p: Player, rev: number) {
  const g = p.game;
  if (!g) return { profile: p, rev, time: Date.now(), current: null };
  const { board, r, cat } = await get(db, g.q);
  return {
    profile: { ...p, game: null, last: null },
    rev,
    time: Date.now(),
    current: {
      id: g.id,
      mode: g.mode,
      bot: g.bot,
      start: g.start,
      end: g.end,
      count: g.count,
      goal: g.goal,
      plan: g.plan.filter((t) => t <= g.end - g.start),
      index: g.items.length,
      correct: g.items.filter((x) => x.ok).length,
      line: g.line,
      board,
      r,
      cat,
      scored: g.fresh && ["place", "ai"].includes(g.mode),
      previous: g.items.at(-1)?.ok,
      variation: g.items.at(-1)?.variation,
    },
  };
}
app.onError((err, c) => {
  if (["invalid", "illegal", "locked", "empty"].includes(err.message))
    return c.json({ error: err.message }, 400);
  console.error(err.message);
  return c.json({ error: "server" }, 500);
});
app.post("/api/play", async (c) => {
  const db = c.env.DB,
    token = c.req.header("Authorization")?.slice(7) || "";
  const who = await identity(db, token);
  if (!who) return c.json({ error: "expired" }, 401);
  const user = who.player;
  c.header("Cache-Control", "no-store");
  const body = await c.req.json();
  let row = await db
    .prepare("SELECT rev,state FROM players WHERE id=?")
    .bind(user)
    .first<{ rev: number; state: string }>();
  if (!row && who.email) return c.json({ error: "expired" }, 401);
  if (!row) {
    await db
      .prepare("INSERT OR IGNORE INTO players VALUES (?,0,0,?)")
      .bind(user, JSON.stringify(player()))
      .run();
    row = await db
      .prepare("SELECT rev,state FROM players WHERE id=?")
      .bind(user)
      .first<{ rev: number; state: string }>();
  }
  const { rev, state } = row!,
    p: Player = JSON.parse(state),
    g = p.game,
    now = Date.now();
  p.avatar ??= 0;
  p.streak ??= 0;
  p.bestStreak ??= 0;
  p.nickname ||= "Guest-" + crypto.randomUUID().slice(0, 6);
  p.weekly ??= activityPoints(p);
  if (!g) rotate(p, now);
  const before = activityPoints(p),
    rating = Math.round(p.skill.rating);
  const ops: D1PreparedStatement[] = [];
  const action = body.action;
  if (action !== "load" && body.rev !== rev)
    return c.json({ error: "stale" }, 409);
  if (g && g.end <= now) {
    if (
      (action === "answers" || action === "quit") &&
      Array.isArray(body.lines)
    )
      await applyLines(db, user, p, g, body.lines, now, ops, rev);
    if (p.game) finish(p, g, now, action === "quit" && !!p.game);
  } else if (g) {
    if (action === "pack") {
      const ids = g.pre ?? [g.q];
      const puzzles = [];
      for (let pi = 0; pi < ids.length; pi++) {
        const q = await get(db, ids[pi]);
        puzzles.push({
          id: ids[pi],
          r: q.r,
          cat: q.cat,
          board: q.board,
          tree: q.tree,
          fresh: g.preFresh?.[pi] ?? (pi === 0 ? g.fresh : false),
        });
      }
      return c.json({ match: g.id, puzzles });
    } else if (action === "answers") {
      await applyLines(db, user, p, g, body.lines, now, ops, rev);
    } else if (action === "quit") {
      if (Array.isArray(body.lines))
        await applyLines(db, user, p, g, body.lines, now, ops, rev);
      if (p.game) finish(p, g, now, true);
    } else if (action === "move" || action === "pass") {
      const q = await get(db, g.q);
      const step =
        action === "pass"
          ? { done: true, line: g.line, ok: false, variation: false }
          : decide(q.board, q.tree, g.line, String(body.coord));
      g.line = step.line;
      if (step.done) {
        const item = {
          id: g.q,
          cat: q.cat,
          r: q.r,
          ok: step.ok,
          variation: step.variation,
          line: g.line,
          scored:
            !!g.line.length && g.fresh && ["ai", "place"].includes(g.mode),
        };
        g.items.push(item);
        rate(p, item, now);
        if (g.items.length === g.count) finish(p, g, now);
        else if (g.pre) {
          const ni = g.items.length;
          g.q = g.pre[ni];
          g.fresh = g.preFresh?.[ni] ?? false;
          g.line = [];
        } else await choose(db, user, g, p);
      }
    } else if (action !== "load") throw Error("locked");
  } else {
    if (action === "boards")
      return c.json({ rows: await boards(db, user, p.week, p.day) });
    if (action === "history") {
      const rows = await db
        .prepare(
          "SELECT summary FROM matches WHERE player=? ORDER BY ended DESC LIMIT 20",
        )
        .bind(user)
        .all<{ summary: string }>();
      return c.json({
        events: (
          await db
            .prepare(
              "SELECT at,kind,mode,delta FROM events WHERE player=? ORDER BY rev DESC LIMIT 20",
            )
            .bind(user)
            .all()
        ).results,
        history: rows.results.map((x) => JSON.parse(x.summary)),
      });
    }
    if(action==="avatar"&&body.honor!==undefined){
 if(body.honor!==0&&(!honors.includes(body.honor)||body.honor>confirmed(p)))throw Error("invalid");
 p.honor=body.honor;
 }else if (action === "avatar" && body.pixels !== undefined) {
      if (
        typeof body.pixels !== "string" ||
        body.pixels.length !== 36864 ||
        /[^A-Za-z0-9+/]/.test(body.pixels)
      )
        throw Error("invalid");
      p.portrait = crypto.randomUUID();
      ops.push(
        db
          .prepare(
            "INSERT OR REPLACE INTO portraits SELECT id,?,? FROM players WHERE id=? AND rev=?",
          )
          .bind(p.portrait, body.pixels, user, rev),
      );
    } else if (action === "avatar") {
      if (
        !Number.isInteger(body.avatar) ||
        body.avatar < 0 ||
        body.avatar >= avatarCount
      )
        throw Error("invalid");
      p.avatar = body.avatar;
      if (p.portrait) {
        p.portrait = "";
        ops.push(
          db
            .prepare(
              "DELETE FROM portraits WHERE player=? AND EXISTS(SELECT 1 FROM players WHERE id=? AND rev=?)",
            )
            .bind(user, user, rev),
        );
      }
    } else if (action === "rename") {
      const name =
        typeof body.name === "string" ? body.name.normalize("NFC").trim() : "";
      if (!/^[\p{L}\p{N}_ -]{2,16}$/u.test(name))
        return c.json({ error: "badName" }, 400);
      p.nickname = name;
    } else if (action === "start")
      await start(db, user, p, body.mode, body.bot ?? 0, body.rank ?? 5);
    else if (action === "buy") rewardBuy(p, body.i);
    else if (action === "replay" || action === "review") {
      let previous = p.last;
      if (body.match && body.match !== p.last?.id) {
        const raw = await db
          .prepare("SELECT summary FROM matches WHERE id=? AND player=?")
          .bind(body.match, user)
          .first<string>("summary");
        if (!raw) throw Error("invalid");
        previous = JSON.parse(raw);
      }
      const item = previous?.items[body.i];
      if (!item || !Number.isInteger(body.i)) throw Error("invalid");
      const q = await get(db, item.id);
      if (action === "replay")
        return c.json({
          board: q.board,
          line: best(q.tree),
          played: item.line,
        });
      if (previous?.valid && previous.mode === "ai") review(p);
    } else if (action !== "load") throw Error("invalid");
  }
  if (g?.mode === "place" && !p.game && p.rated === 0) p.skill.rating = 1100;
  p.weekly += activityPoints(p) - before;
  if (!p.game) rotate(p, now);
  if (JSON.stringify(p) === state)
    return c.json({ ...(await snapshot(db, p, rev)), email: who.email });
  const kind =
    g && g.end <= now
      ? "timeout"
      : g && !p.game && action !== "quit"
        ? "finish"
        : action;
  ops.push(
    db
      .prepare(
        "INSERT INTO events SELECT id,rev+1,?,?,?,? FROM players WHERE id=? AND rev=?",
      )
      .bind(
        now,
        kind,
        g?.mode ?? p.game?.mode ?? "",
        Math.round(p.skill.rating) - rating,
        user,
        rev,
      ),
    db
      .prepare(
        "DELETE FROM events WHERE player=? AND rev<=? AND EXISTS(SELECT 1 FROM players WHERE id=? AND rev=?)",
      )
      .bind(user, rev - 99, user, rev),
  );
  // All effects depend on the same revision. D1 executes the batch atomically.
  if (p.game && p.game.fresh)
    ops.push(
      db
        .prepare(
          "INSERT OR IGNORE INTO seen SELECT id,? FROM players WHERE id=? AND rev=?",
        )
        .bind(p.game.q, user, rev),
    );
  if (g && !p.game)
    ops.push(
      db
        .prepare(
          "INSERT INTO matches SELECT ?,id,?,? FROM players WHERE id=? AND rev=?",
        )
        .bind(g.id, now, JSON.stringify(p.last), user, rev),
    );
  ops.push(
    db
      .prepare(
        "UPDATE players SET state=?,rev=rev+1,stars=? WHERE id=? AND rev=?",
      )
      .bind(JSON.stringify(p), sum(p.stars), user, rev),
  );
  const result = await db.batch(ops);
  if (!result.at(-1)?.meta.changes) return c.json({ error: "stale" }, 409);
  return c.json({ ...(await snapshot(db, p, rev + 1)), email: who.email });
});
export default app;
import { activityPoints, avatarCount,confirmed,honors } from "../shared/game";
import { boards } from "./boards";
