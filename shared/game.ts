import { RANK_TABLE, updateGlicko2 } from "./glicko";
export const ranks = RANK_TABLE.slice(0, 22);
export function rankIndex(r: number) {
  return Math.min(21, Math.max(0, Math.round((r - 600) / 100)));
}
export const label = (i: number) => ranks[i]?.label.toUpperCase() || "—";
export const bots =
  "Sumi Yuzu Kiki Mika Hana Rin Taro Nori Yuki Kai Nao Aki Rei Sora Ken En Kumo Riku Koi Ito Kuro Momo Kaze Kiri Shiro Haku Ume Ryo Fuyu Gin Kitsu Take Hoshi Tsubaki Ren Ibuki Haru Kaede Shun Aoi Akira Jun Sakura Yuri Shin Makoto Izumi Tsuki Zen Raiden Ryu Tora Kaito Hotaru Asahi Kaoru Taki Saku Ruri Ten"
    .split(" ")
    .map((name, i) => ({
      name,
      i,
      r: Math.round((i * 21) / 59),
      style: i % 3,
    }));
export type GearKind = "frame" | "stone" | "board";
export const gearInfo: ReadonlyArray<{ kind: GearKind; key: string }> = [
  { kind: "frame", key: "bamboo" },
  { kind: "stone", key: "celadon" },
  { kind: "board", key: "nightrain" },
  { kind: "frame", key: "frost" },
  { kind: "frame", key: "sunset" },
  { kind: "frame", key: "dragon" },
  { kind: "frame", key: "starlight" },
  { kind: "stone", key: "obsidian" },
  { kind: "stone", key: "amber" },
  { kind: "stone", key: "ivory" },
  { kind: "board", key: "sandal" },
  { kind: "board", key: "maple" },
  { kind: "board", key: "galaxy" },
];
export const goods = [100, 500, 1200, 250, 400, 650, 900, 700, 850, 1000, 950, 1400, 1600];
export function level(x: number) {
  let n = 1;
  while (n < 100 && x >= 80 + 20 * n) {
    x -= 80 + 20 * n;
    n++;
  }
  return {
    n,
    x,
    max: n === 100 ? 0 : 80 + 20 * n,
    prestige: n === 100 ? Math.min(10, Math.floor(x / 5000)) : 0,
  };
}
export function exam(target: number) {
  return target >= 20
    ? [20, 15]
    : target >= 15
      ? [15, 11]
      : [10, target <= 5 ? 6 : 7];
}
export type Mode = "ai" | "place" | "exam" | "practice";
export type Board = {
  b: string[];
  w: string[];
  box: { x1: number; x2: number; y1: number; y2: number };
};
export type Answer = { coord: string; status: string; children: Answer[] };
export type Item = {
  id: number;
  r: number;
  cat: string;
  line: string[];
  ok: boolean;
  scored: boolean;
  variation?: boolean;
};
export type Game = {
  id: string;
  mode: Mode;
  bot: number;
  start: number;
  end: number;
  plan: number[];
  goal: number;
  count: number;
  target: number;
  items: Item[];
  q: number;
  line: string[];
  fresh: boolean;
  seed: number;
  pool: number[];
  pre?: number[];
  preFresh?: boolean[];
};
export type Result = Pick<
  Game,
  "items" | "id" | "mode" | "bot" | "target" | "goal"
> & {
  correct: number;
  ai: number;
  valid: boolean;
  win: boolean;
  star: number;
  xp: number;
  gold: number;
  delta: number;
  before: number;
  at: number;
  newBadges: string[];
  bonus?: {percent:number;xp:number;gold:number};
  unlocked?:number;
};
export const avatarCount = 12,
  correctXP = 2,
  dailyPayoutLimit = 10;
export const honors=[15,17,19,21];
export const rankBonus=(cert:number)=>5*Math.max(0,cert);
export const confirmed=(p:Player)=>p.rated>=30?p.cert:-1;
export const topHonor=(rank:number)=>honors.filter(n=>n<=rank).at(-1)??0;
export const wornHonor=(p:Player)=>p.honor??topHonor(confirmed(p));
export function promotionReward(target:number){
 const xp=target<=5?100:target<=10?200:target<=14?300:target<=17?500:target<=20?800:2000;
 return {xp,gold:target===21?5000:xp*2}
}
export function matchBonus(cert:number,correct:number,win:boolean){
 const percent=rankBonus(cert),baseXP=20+correct*correctXP+(win?10:0),baseGold=win?15:10;
 return {percent,xp:Math.round(baseXP*percent/100),gold:Math.round(baseGold*percent/100)};
}
export function player() {

  return {
    honor:null as number|null,
    avatar: 0,
    portrait: "",
    nickname: "",
    weekly: 0,
    xp: 0,
    gold: 0,
    cert: -1,
    skill: { rating: 1100, rd: 300, volatility: 0.06 },
    rated: 0,
    placed: false,
    retry: 0,
    stars: Array<number>(60).fill(0),
    played: [] as number[],
    wins: 0,
    streak: 0,
    bestStreak: 0,
    completed: 0,
    correct: 0,
    reviewed: 0,
    chapter: 0,
    day: -1,
    week: -1,
    days: 0,
    daily: 0,
    review: false,
    chapterDone: false,
    full: false,
    history: [] as [number, number][],
    stats: {} as Record<string, [number, number]>,
    owned: [] as number[],
    equipped: [] as number[],
    badges: [] as string[],
    game: null as Game | null,
    last: null as Result | null,
  };
}
export type Player = ReturnType<typeof player>;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export function rotate(p: Player, now: number) {
  const day = Math.floor(now / 86400000),
    week = Math.floor((day + 3) / 7);
  if (week !== p.week) {
    p.weekly = 0;
    p.week = week;
    p.days = 0;
  }
  if (day !== p.day) {
    p.day = day;
    p.daily = 0;
    p.review = false;
    p.chapterDone = false;
    p.full = false;
  }
}
export const activityPoints = (p: Player) =>
  (p.daily ? 30 : 0) + (p.review ? 30 : 0) + (p.daily >= 2 ? 40 : 0);
export function badge(p: Player, key: string) {
  if (!p.badges.includes(key)) p.badges.push(key);
}
function gain(p: Player, x: number, g: number) {
  p.xp += x;
  p.gold += g;
}
export const milestones = {
  completed: [1, 5, 10, 30, 60, 100, 200, 500],
  wins: [1, 3, 10, 25, 50, 100, 200, 300],
  correct: [10, 50, 100, 250, 500, 1000, 2500, 5000],
  played: [5, 10, 20, 30, 45, 60],
  stars: [10, 30, 60, 90, 120, 150, 180],
  reviewed: [3, 7, 14, 30, 60, 100],
  level: [3, 5, 10, 20, 30, 40, 50, 75, 100],
};
export function grantMilestones(p: Player) {
  const values = {
    ...p,
    level: level(p.xp).n,
    played: p.played.length,
    stars: sum(p.stars),
  };
  for (const [key, tiers] of Object.entries(milestones))
    for (const n of tiers)
      if (values[key as keyof typeof milestones] >= n) badge(p, key + " " + n);
}
export function progress(p: Player, afterReview: boolean) {
  if (
    !p.chapterDone &&
    p.daily &&
    [
      true,
      p.played.length >= 2,
      p.review,
      p.played.length >= 3,
      p.daily >= 2,
      afterReview,
      true,
    ][p.chapter]
  ) {
    p.chapter++;
    p.chapterDone = true;
    gain(p, 50, 30);
    if (p.chapter === 7) badge(p, "graduate");
  }
  if (!p.full && p.daily >= 2 && p.review) {
    p.full = true;
    gain(p, 40, 30);
  }
  grantMilestones(p);
}
export function review(p: Player) {
  if (p.review) return;
  p.review = true;
  p.reviewed++;
  gain(p, 20, 10);
  badge(p, "review");
  progress(p, false);
}
export const ready = (p: Player) =>
  p.cert >= 0 &&
  p.cert < 21 &&
  p.rated >= 30 &&
  p.retry === 0 &&
  p.skill.rating >= ranks[p.cert + 1].rating;
export function rate(p: Player, it: Item, now: number) {
  if (!it.scored || !it.line.length) return;
  const last = p.history.at(-1)?.[0] || now;
  const idle = Math.max(0, Math.floor((now - last) / 86400000) - 7);
  p.skill.rd = Math.min(350, Math.sqrt(p.skill.rd ** 2 + idle * 100));
  p.skill = updateGlicko2(p.skill, [
    { oppRating: ranks[it.r].rating, oppRd: 80, score: it.ok ? 1 : 0 },
  ]);
  p.skill.rating = Math.min(2700, Math.max(600, p.skill.rating));
  p.rated++;
  p.retry = Math.max(0, p.retry - 1);
  const stat = (p.stats[it.cat] ??= [0, 0]);
  stat[1]++;
  if (it.ok) stat[0]++;
  p.history.push([now, p.skill.rating]);
  p.history = p.history.filter(([t]) => t > now - 30 * 86400000).slice(-300);
  if (p.rated === 30) p.cert = rankIndex(p.skill.rating);
}
export function finish(p: Player, g: Game, now: number, quit = false): Result {
  const correct = g.items.filter((x) => x.ok).length,
    ai = g.plan.filter((t) => t <= g.end - g.start).length;
  const valid =
    !quit &&
    (g.mode === "ai"
      ? g.items.filter((x) => x.line.length > 0).length >= 3
      : g.items.length === g.count &&
        (g.mode !== "place" || g.items.every((x) => x.scored)));
  const win =
    valid &&
    (g.mode === "exam" ? correct >= g.goal : g.mode === "ai" && correct > ai);
  let star = 0,bonus:Result["bonus"],unlocked: number|undefined;
  const { xp, gold } = p,
    old = p.badges.length;
  if (g.mode === "place" && valid && p.rated <= 30) {
    p.placed = true;
    p.cert = rankIndex(p.skill.rating);
  }
  if (g.mode === "exam") {
    if (win) {
      p.cert = g.target;
      const reward=promotionReward(g.target);
      if(!p.badges.includes("rank "+label(g.target)))gain(p,reward.xp,reward.gold);
      if(honors.includes(g.target)){p.honor=null;unlocked=g.target}
      badge(p, "rank " + label(g.target));
      grantMilestones(p);
    } else p.retry = 10;
  }
  if (valid && g.mode === "ai") {
    p.daily++;
    p.completed++;
    p.correct += correct;
    badge(p, "debut");
    if (!p.played.includes(g.bot)) p.played.push(g.bot);
    if (p.played.length >= 3) badge(p, "friends");
    if (p.daily <= dailyPayoutLimit){
      bonus=matchBonus(confirmed(p),correct,win);
      gain(p, 20 + correct * correctXP + (win ? 10 : 0)+bonus.xp,(win ? 15 : 10)+bonus.gold);
    }
    if (p.daily === 1) {
      gain(p, 20, 10);
      p.days++;
      if (p.days === 4) gain(p, 100, 100);
    }
    if (p.daily === 2) gain(p, 20, 10);
    if (g.mode === "ai" && valid) {
      if (win) {
        p.streak = (p.streak ?? 0) + 1;
        p.bestStreak = Math.max(p.bestStreak ?? 0, p.streak);
      } else p.streak = 0;
    }
    if (win) {
      p.wins++;
      badge(p, "victory");
      const n = correct === 10 ? 3 : correct >= 8 ? 2 : 1;
      star = Math.max(0, n - p.stars[g.bot]);
      p.stars[g.bot] += star;
      if (sum(p.stars) >= 3) badge(p, "collector");
      if (n === 3) badge(p, "perfect");
      if (p.stars.slice(0, 3).every((n) => n === 3)) badge(p, "grove");
    }
    progress(p, p.review);
  }
  p.game = null;
  return (p.last = {
    id: g.id,
    items: g.items,
    mode: g.mode,
    bot: g.bot,
    goal: g.goal,
    target: g.target,
    correct,
    ai,
    valid,
    win,
    star,bonus,unlocked,
    xp: p.xp - xp,
    gold: p.gold - gold,
    delta: Math.round(p.skill.rating - g.seed),
    before: g.seed,
    at: now,
    newBadges: p.badges.slice(old),
  });
}
export function plan(bot: number, pool: number[], rand = Math.random) {
  let t = 0;
  const times: number[] = [],
    b = bots[bot];
  for (const r of pool) {
    t += Math.max(
      2400,
      (5200 + rand() * 4900 + (r - b.r) * 540) * [1.13, 0.84, 1][b.style],
    );
    if (
      rand() <
      1 / (1 + Math.exp((r - b.r) * 0.54 - 0.46 + [0, 0.13, -0.12][b.style]))
    )
      times.push(Math.round(t));
  }
  return times;
}
export function rewardBuy(p: Player, i: number) {
  if (!Number.isInteger(i) || !goods[i]) return;
  if (!p.owned.includes(i)) {
    if (p.gold < goods[i]) return;
    p.gold -= goods[i];
    p.owned.push(i);
  }
  const kind = gearInfo[i].kind;
  p.equipped = p.equipped.filter((n) => gearInfo[n]?.kind !== kind);
  if (!p.equipped.includes(i)) p.equipped.push(i);
}
