import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import app from "../worker/index";
import { player, rotate } from "../shared/game";

// Local in-memory D1 adapter for transaction and replay tests.
function fixture(mail = false) {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("schema.sql", "utf8"));
  const insert = db.prepare("INSERT INTO puzzles VALUES(?,?,?,'tesuji',?,?)");
  const board = { b: ["ab"], w: ["aa"], box: { x1: 0, y1: 0, x2: 7, y2: 7 } };
  for (let n = 1; n <= 40; n++)
    insert.run(
      n,
      "key" + n,
      6,
      JSON.stringify(board),
      JSON.stringify({
        children: [{ coord: "ba", status: "ok", children: [] }],
      }),
    );
  function prepare(sql: string) {
    const q = db.prepare(sql);
    return {
      bind(...a: (string | number)[]) {
        return {
          first: (key?: string) => {
            const row = q.get(...a);
            return key ? row?.[key] : row;
          },
          all: () => ({ results: q.all(...a) }),
          run: () => ({ meta: q.run(...a) }),
        };
      },
    };
  }
  const env = {
    OTP_SECRET: crypto.randomUUID(),
    LOCAL_MAIL_TEST: "1",
    ...(mail ? { RESEND_API_KEY: "mock", MAIL_FROM: "mock@example.test" } : {}),
    DB: {
      prepare,
      batch: (stmts: { run: () => unknown }[]) => {
        db.exec("BEGIN");
        try {
          const res = stmts.map((s) => s.run());
          db.exec("COMMIT");
          return res;
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
    },
  };
  const token = crypto.randomUUID();
  const request = (action: string, rev: number, props: object = {}) =>
    app.request(
      "/api/play",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, rev, ...props }),
      },
      env,
    );
  const call = (path: string, body: object, credential: string = token) =>
    app.request(
      "http://localhost/api/" + path,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + credential,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
      env,
    );
  return { db, request, call, token };
}
test("link, restore on another device, logout, expire and keep independent guest progress", async () => {
  const { db, call, request } = fixture();
  await request("load", 0);
  await request("rename", 1, { name: "Saved" });
  const email = "one@example.test",
    second = crypto.randomUUID();
  const send = async (credential?: string) =>
    (
      (await (await call("auth/send", { email }, credential)).json()) as {
        testCode: string;
      }
    ).testCode;
  const code = await send();
  assert.match(code, /^\d{6}$/);
  assert.equal((await call("auth/send", { email })).status, 429);
  const login = await call("auth/verify", { email, code });
  const { session, linked } = (await login.json()) as any;
  assert.ok(linked);
  assert.equal((await request("load", 0)).status, 401);
  const load = async (k: string) =>
    (await (await call("play", { action: "load" }, k)).json()) as any;
  assert.equal((await load(session)).profile.nickname, "Saved");
  const guest = await load(second);
  assert.notEqual(guest.profile.nickname, "Saved");
  assert.equal(
    (await call("auth/verify", { email, code }, second)).status,
    400,
  );
  db.exec("UPDATE challenges SET sent=sent-61000");
  const code2 = await send(second);
  const other = (await (
    await call("auth/verify", { email, code: code2 }, second)
  ).json()) as any;
  assert.equal(other.linked, false);
  assert.equal((await load(other.session)).profile.nickname, "Saved");
  assert.equal((await load(second)).profile.nickname, guest.profile.nickname);
  assert.equal(
    (await call("auth/verify", { email, code: code2 }, second)).status,
    400,
  );
  await call("auth/logout", {}, session);
  assert.equal((await call("play", { action: "load" }, session)).status, 401);
  assert.equal((await load(other.session)).email, email);
  db.exec("UPDATE sessions SET expires=0");
  assert.equal(
    (await call("play", { action: "load" }, other.session)).status,
    401,
  );
});
test("email proofs are device-bound, time limited and locked after five errors", async () => {
  const { call, db, request } = fixture();
  await request("load", 0);
  assert.equal(
    (await call("auth/send", { email: "nobody@example.org" })).status,
    503,
  );
  const other = crypto.randomUUID();
  await call("play", { action: "load" }, other);
  for (const email of ["expire@example.test", "lock@example.test"]) {
    const { testCode: code } = (await (
      await call("auth/send", { email })
    ).json()) as any;
    assert.equal(
      (await call("auth/verify", { email, code }, other)).status,
      400,
    );
    if (email.startsWith("expire")) db.exec("UPDATE challenges SET sent=0");
    else
      for (let i = 0; i < 5; i++)
        assert.equal(
          (
            await call("auth/verify", {
              email,
              code: code === "999999" ? "000000" : "999999",
            })
          ).status,
          400,
        );
    assert.equal((await call("auth/verify", { email, code })).status, 400);
  }
  assert.equal(db.prepare("SELECT * FROM accounts").get(), undefined);
});
test("provider rejects domain or sandbox recipient without retaining a usable code", async (t) => {
  const { db, request, call } = fixture(true);
  await request("load", 0);
  let message = "The example.org domain is not verified.";
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message }, { status: 403 }),
  );
  for (const error of ["mailDomain", "mailSandbox"]) {
    const response = await call("auth/send", { email: "example@example.org" });
    assert.deepEqual(await response.json(), { error });
    assert.equal(db.prepare("select * from challenges").get(), undefined);
    message = "You can only send testing emails to your own email address.";
  }
});
test("honor frames require calibrated rank and survive reload",async()=>{
 const {request,db}=fixture();await request("load",0);
 const p=player();rotate(p,Date.now());p.cert=17;p.rated=29;p.nickname="Test";
 const save=()=>db.prepare("UPDATE players SET state=?").run(JSON.stringify(p));
 save();
 assert.equal((await request("avatar",1,{honor:15})).status,400);
 p.rated=30;save();
 for(const honor of [16,19,21,-1,"15"])assert.equal((await request("avatar",1,{honor})).status,400);
 assert.equal((await request("avatar",1,{honor:15})).status,200);
 assert.equal(((await (await request("load",0)).json()) as any).profile.honor,15);
 const boards=await (await request("boards",2)).json() as any;
 assert.equal(boards.rows.find((r:any)=>r.self).honor,15);
});
test("avatar selection is bounded, persisted, and revision guarded", async () => {
  const { request } = fixture();
  await request("load", 0);
  for (const avatar of [-1, 12, 1.5, "2"])
    assert.equal((await request("avatar", 1, { avatar })).status, 400);
  assert.equal((await request("avatar", 1, { avatar: 7 })).status, 200);
  assert.equal((await request("avatar", 1, { avatar: 9 })).status, 409);
  assert.equal(
    ((await (await request("load", 0)).json()) as any).profile.avatar,
    7,
  );
});
test("portrait pixels are bounded, isolated from profiles and deleted on reset", async () => {
  const { db, request } = fixture();
  await request("load", 0);
  for (const pixels of ["bad", "!".repeat(36864)])
    assert.equal((await request("avatar", 1, { pixels })).status, 400);
  const pixels = "A".repeat(36864);
  const response = await request("avatar", 1, { pixels });
  assert.equal(response.status, 200);
  assert.ok(!(await response.text()).includes(pixels));
  assert.equal((await request("avatar", 1, { avatar: 1 })).status, 409);
  assert.ok(db.prepare("select key from portraits").get());
  assert.equal((await request("avatar", 2, { avatar: 1 })).status, 200);
  assert.equal(db.prepare("select key from portraits").get(), undefined);
});
test("names, private event history, ranked ties and weekly rollover", async () => {
  const { db, request } = fixture();
  await request("load", 0);
  assert.equal((await request("rename", 1, { name: "<bad>" })).status, 400);
  const renamed = (await (
    await request("rename", 1, { name: "云 松" })
  ).json()) as any;
  assert.equal(renamed.profile.nickname, "云 松");
  assert.equal((await request("rename", 1, { name: "wrong" })).status, 409);
  const p = renamed.profile;
  p.weekly = 70;
  p.rated = 1;
  db.prepare("update players set state=?,stars=3").run(JSON.stringify(p));
  db.prepare("insert into players values('privateID',1,3,?)").run(
    JSON.stringify({ ...p, nickname: "Rival" }),
  );
  db.exec("insert into events values('privateID',1,0,'privateEvent','',0)");
  const logs = (await (await request("history", 2)).json()) as any;
  assert.deepEqual(
    logs.events.map((x: any) => x.kind),
    ["rename", "load"],
  );
  const { rows } = (await (await request("boards", 2)).json()) as any;
  assert.ok(!JSON.stringify(rows).includes("privateID"));
  for (let i = 0; i < 3; i++) {
    const group = rows.filter((x: any) => x.tab === i);
    assert.ok(group.some((x: any) => x.ai));
    assert.equal(
      group.find((x: any) => x.self).pos,
      group.find((x: any) => x.name === "Rival").pos,
    );
    assert.ok(
      group.every((x: any, j: number) => !j || x.score <= group[j - 1].score),
    );
  }
  rotate(p, Date.now() + 7 * 86400000);
  assert.equal(p.weekly, 0);
});
test("promotion exam checks eligibility, withholds solutions, settles once and cannot reuse seen questions", async () => {
  const { db, request } = fixture();
  await request("load", 0);
  const p = player();
  rotate(p, Date.now());
  p.rated = 30;
  p.cert = 5;
  p.skill.rating = 1199;
  const save = () =>
    db.prepare("update players set state=?").run(JSON.stringify(p));
  save();
  assert.equal((await request("start", 1, { mode: "exam" })).status, 400);
  p.skill.rating = 1200;
  save();
  const first = await request("start", 1, { mode: "exam" });
  assert.equal(first.status, 200);
  const view = (await first.json()) as any;
  assert.equal(view.current.goal, 7);
  assert.equal(view.current.tree, undefined);
  assert.equal(view.profile.game, null);
  assert.equal((await request("replay", 2, { i: 0 })).status, 400);
  for (let i = 0; i < 10; i++) {
    const res = await request("move", 2 + i, { coord: "ba" });
    assert.equal(res.status, 200);
  }
  const result = ((await (await request("load", 0)).json()) as any).profile;
  assert.deepEqual(
    [result.cert, result.xp, result.gold, result.rated, result.skill.rating],
    [6, 200, 400, 30, 1200],
  );
  assert.equal((await request("move", 11, { coord: "ba" })).status, 409);
  assert.equal(db.prepare("select count(*) as n from matches").get()!.n, 1);
  assert.equal(db.prepare("select count(*) as n from seen").get()!.n, 10);
  assert.equal(
    new Set(result.last.items.map((x: { id: number }) => x.id)).size,
    10,
  );
});
test("missing pool and timeout never fabricate promotion", async () => {
  const { db, request } = fixture();
  await request("load", 0);
  const p = player();
  rotate(p, Date.now());
  p.rated = 30;
  p.cert = 20;
  p.skill.rating = 2700;
  db.prepare("update players set state=?").run(JSON.stringify(p));
  const res = await request("start", 1, { mode: "exam" });
  assert.deepEqual(await res.json(), { error: "empty" });
  p.cert = 5;
  db.prepare("update players set state=?").run(JSON.stringify(p));
  await request("start", 1, { mode: "exam" });
  db.exec("UPDATE players SET state=json_set(state,'$.game.end',1)");
  const r = (await (await request("move", 2, { coord: "ba" })).json()) as any;
  assert.equal(r.current, null);
  assert.equal(r.profile.cert, 5);
  assert.equal(r.profile.retry, 10);
  assert.equal(r.profile.xp, 0);
});
