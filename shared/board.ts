import type { Board, Answer } from "./game";
export const axis = "abcdefghijklmnopqrs";
export const coord = (x: number, y: number) => axis[x] + axis[y];
export type Position = Record<string, "B" | "W">;
export function initial(b: Board) {
  const grid: Position = {};
  for (const x of b.b) grid[x] = "B";
  for (const x of b.w) grid[x] = "W";
  return grid;
}
function neighbors(s: string) {
  const x = axis.indexOf(s[0]),
    y = axis.indexOf(s[1]);
  return [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
    .filter(([i, j]) => i >= 0 && j >= 0 && i < 19 && j < 19)
    .map(([i, j]) => coord(i, j));
}
function dead(grid: Position, s: string) {
  const group = new Set([s]);
  for (const u of group)
    for (const v of neighbors(u)) {
      if (!grid[v]) return [];
      if (grid[v] === grid[s]) group.add(v);
    }
  return [...group];
}
export function play(
  grid: Position,
  s: string,
  color: "B" | "W",
  prior?: Position,
): Position | null {
  if (!/^[a-s]{2}$/.test(s) || grid[s]) return null;
  const g = { ...grid, [s]: color };
  for (const n of neighbors(s))
    if (g[n] && g[n] !== color) for (const a of dead(g, n)) delete g[a];
  if (dead(g, s).length) return null;
  if (
    prior &&
    Object.keys(g).length === Object.keys(prior).length &&
    Object.keys(g).every((k) => g[k] === prior[k])
  )
    return null;
  return g;
}
export function replay(b: Board, line: string[]) {
  let grid = initial(b),
    prev: Position | undefined;
  for (const [i, s] of line.entries()) {
    const next = play(grid, s, i % 2 ? "W" : "B", prev);
    if (!next) throw Error("illegal");
    prev = grid;
    grid = next;
  }
  return { grid, prev };
}
export function best(t: Answer) {
  const line: string[] = [];
  for (
    let a = t.children.find((n) => n.status === "ok");
    a;
    a = a.children.find((n) => n.status === "ok")
  )
    line.push(a.coord);
  return line;
}
export function decide(b: Board, t: Answer, line: string[], s: string) {
  const { grid, prev } = replay(b, line);
  if (!play(grid, s, "B", prev)) throw Error("illegal");
  for (const move of line) t = t.children.find((a) => a.coord === move)!;
  const choice = t.children.find((a) => a.coord === s);
  const next = line.concat(s);
  if (!choice || choice.status === "fail")
    return { line: next, done: true, ok: false };
  if (choice.status === "variation")
    return { line: next, done: true, ok: false, variation: true };
  const reply = choice.children.find((a) => a.status === "ok");
  if (reply) next.push(reply.coord);
  return {
    line: next,
    done: !reply?.children.some((a) => a.status === "ok"),
    ok: true,
  };
}
