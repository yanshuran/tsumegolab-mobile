import { DatabaseSync } from "node:sqlite";
import { best, decide, replay } from "../shared/board";
import type { Answer, Board } from "../shared/game";

const db = new DatabaseSync(
  process.argv[2] || "../tsumego-factory/data/tsumego.db",
  { readOnly: true },
);
let checked = 0,
  plies = 0,
  outside = 0;
for (const row of db
  .prepare(
    "SELECT id,init_black,init_white,crop_box,answer_tree FROM problems WHERE review_status='published'",
  )
  .iterate()) {
  const tree: Answer = JSON.parse(String(row.answer_tree));
  const board: Board = {
    b: JSON.parse(String(row.init_black)),
    w: JSON.parse(String(row.init_white)),
    box: JSON.parse(String(row.crop_box)),
  };
  const solution = best(tree);
  if (!solution.length) throw Error("Empty solution " + row.id);
  let moves: string[] = [];
  let done = false;
  while (!done) {
    const c = solution[moves.length];
    const x = c.charCodeAt(0) - 97,
      y = c.charCodeAt(1) - 97;
    if (
      x < board.box.x1 ||
      x > board.box.x2 ||
      y < board.box.y1 ||
      y > board.box.y2
    )
      outside++;
    const next = decide(board, tree, moves, c);
    if (!next.ok) throw Error("Wrong path " + row.id);
    done = next.done;
    moves = next.line;
  }
  replay(board, moves);
  plies += moves.length;
  checked++;
}
console.log({ checked, plies, outside });
if (!checked || outside) process.exitCode = 1;
