import test from "node:test";
import assert from "node:assert/strict";
import {
  player,rankBonus,wornHonor,activityPoints,
  rotate,
  finish,
  review,
  exam,
  rate,
  rankIndex,
  ready,
  bots,
  level,
  sum,
  rewardBuy,
  type Game,
} from "../shared/game";
import { play, initial, decide } from "../shared/board";

function game(correct = 5, opponent = 4, bot = 0): Game {
  return {
    id: "test",
    mode: "ai",
    start: 0,
    end: 90000,
    bot,
    pool: [],
    count: 10,
    goal: 0,
    target: 0,
    plan: Array(opponent).fill(5000),
    items: Array.from({ length: 10 }, (_, i) => ({
      id: i,
      r: 1,
      cat: "tesuji",
      line: ["aa"],
      ok: i < correct,
      scored: true,
    })),
    q: 1,
    line: [],
    fresh: false,
    seed: 1100,
  };
}
test("rank bonus only affects daily base XP and gold, preserving activity, rating and stars",()=>{
 for(const [cert,rated,extraXP,extraGold] of [[5,29,0,0],[0,30,0,0],[5,30,10,4],[6,30,12,5],[15,30,30,11],[21,30,42,16]]){
 const p=player();p.cert=cert;p.rated=rated;
 const result=finish(p,game(),90000);
 assert.deepEqual([result.xp,result.gold,result.star,p.skill.rating,activityPoints(p)],[110+extraXP,55+extraGold,1,1100,30]);
 assert.deepEqual(result.bonus,{percent:rated<30?0:cert*5,xp:extraXP,gold:extraGold});
 p.daily=9;
 const loss=finish(p,game(0),90000);
 assert.equal(loss.xp,20+Math.round(20*(result.bonus?.percent??0)/100));
 assert.equal(finish(p,game(),90000).xp,0);
 }
});
test("promotion tiers pay once; titles follow the highest unlocked dan",()=>{
 for(let target=1;target<=21;target++){
 const p=player();p.rated=30;p.cert=target-1;
 const g=game(10);g.mode="exam";g.target=target;[g.count,g.goal]=exam(target);g.items=g.items.concat(g.items).slice(0,g.count);
 const result=finish(p,g,90000);
 const xp=target<6?100:target<11?200:target<15?300:target<18?500:target<21?800:2000;
 assert.deepEqual([result.xp,result.gold],[xp,target===21?5000:xp*2]);
 assert.equal(wornHonor(p),target<15?0:target%2?target:target-1);
 assert.equal(rankBonus(p.cert),target*5);
 assert.equal(finish(p,g,90000).xp,0)
 }
});
test("60 bots and 22 active ranks", () => {
  assert.equal(bots.length, 60);
  assert.equal(new Set(bots.map((b) => b.r)).size, 22);
  assert.equal(rankIndex(3000), 21);
});
test("first day, week, month and prestige", () => {
  const p = player();
  for (let i = 0; i < 30; i++) {
    rotate(p, Date.UTC(2026, 11, 14 + i));
    finish(p, game(3, 4, i % 3), 90000);
    if (!i) assert.deepEqual([p.xp, p.gold], [96, 50]);
    review(p);
    review(p);
    finish(p, game(5, 4, i % 3), 90000);
    if (!i) assert.deepEqual([p.xp, p.gold, level(p.xp).n], [216, 115, 2]);
    if (i === 6) assert.deepEqual([p.xp, p.gold, p.chapter], [1612, 905, 7]);
  }
  assert.deepEqual([p.xp, p.gold, level(p.xp).n], [5730, 3160, 20]);
  rewardBuy(p, 0);
  rewardBuy(p, 0);
  assert.equal(p.gold, 3060);
  assert.equal(level(106920).n, 100);
  assert.equal(level(156920).prestige, 10);
});
test("star best, no score on quit or idling, ten daily payouts", () => {
  const p = player();
  finish(p, game(8), 90000);
  finish(p, game(6), 90000);
  assert.equal(sum(p.stars), 2);
  const skip = game(10);
  skip.items.forEach((i) => (i.line = []));
  finish(p, skip, 90000);
  finish(p, game(10), 5000, true);
  assert.equal(sum(p.stars), 2);
  for (let i = 0; i < 8; i++) finish(p, game(8), 90000);
  const res = finish(p, game(10), 90000);
  assert.deepEqual([res.xp, res.gold, res.star], [0, 0, 1]);
});
test("fresh attempts calibrate once; missed exam requires ten more; no demotion", () => {
  const p = player(),
    it = game().items[0];
  rate(p, { ...it, line: [] }, 0);
  rate(p, { ...it, scored: false }, 0);
  assert.equal(p.rated, 0);
  for (let i = 0; i < 30; i++)
    rate(p, { ...it, r: 5, ok: i % 2 === 0 }, 1000 + i);
  const cert = p.cert;
  assert.equal(cert, rankIndex(p.skill.rating));
  assert.ok(cert >= 0);
  p.skill.rating = 2000;
  assert.equal(ready(p), true);
  const g = game();
  g.mode = "exam";
  g.goal = 7;
  g.target = cert + 1;
  finish(p, g, 90000);
  assert.equal(p.retry, 10);
  assert.equal(ready(p), false);
  for (let i = 0; i < 10; i++) rate(p, { ...it, r: 10, ok: true }, 1100 + i);
  assert.equal(ready(p), true);
  g.items = game(8).items;
  finish(p, g, 90000);
  assert.equal(p.cert, cert + 1);
  assert.deepEqual([p.xp, p.gold], [200, 400]);
  rate(p, { ...it, r: 1, ok: false }, 2000);
  assert.equal(p.cert, cert + 1);
  assert.deepEqual([5, 6, 15, 20].map(exam), [
    [10, 6],
    [10, 7],
    [15, 11],
    [20, 15],
  ]);
});
test("capture, suicide, simple ko and multi-step branch", () => {
  assert.deepEqual(play({ aa: "W", ab: "B" }, "ba", "B"), { ab: "B", ba: "B" });
  assert.equal(play({ ab: "B", ba: "B" }, "aa", "W"), null);
  const before = { aa: "W", ab: "B", bb: "W", ca: "W" } as const;
  const after = play(before, "ba", "B")!;
  assert.equal(play(after, "aa", "W", before), null);
  const board = { b: [], w: [], box: { x1: 0, x2: 18, y1: 0, y2: 18 } };
  const tree = {
    coord: "",
    status: "root",
    children: [
      {
        coord: "aa",
        status: "ok",
        children: [
          {
            coord: "ab",
            status: "ok",
            children: [{ coord: "bb", status: "ok", children: [] }],
          },
        ],
      },
    ],
  };
  const step = decide(board, tree, [], "aa");
  assert.equal(step.done, false);
  assert.deepEqual(step.line, ["aa", "ab"]);
  assert.equal(decide(board, tree, step.line, "bb").done, true);
  assert.deepEqual(initial(board), {});
});
