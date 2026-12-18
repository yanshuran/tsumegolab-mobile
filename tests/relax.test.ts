import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeCaptureBoard,
  makeBlastBoard,
  targets,
  capture,
  clearStones,
  groupAt,
  makeCleanBoard,
  sweep,
  cleanSizes,
} from "../shared/relax";
let seed = 42;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
test("blast has exactly one connected, capturable shape and larger grid spacing", () => {
  for (let n = 0; n < 300; n++) {
    const b = makeBlastBoard(random),
      t = targets(b);
    assert.equal(b.size, 9);
    assert.equal(t.length, 1);
    assert.equal(t[0].stones.length, b.cells.filter((v) => v === 2).length);
    assert.ok(t[0].stones.length >= 5 && t[0].stones.length <= 18);
    const cleared = clearStones(b, capture(b, t[0].point));
    assert.equal(targets(cleared).length, 0);
    assert.deepEqual(capture(cleared, t[0].point), []);
    const dragon = makeBlastBoard(random, true),
      d = targets(dragon);
    assert.equal(dragon.size, 11);
    assert.equal(d.length, 1);
    assert.ok(d[0].stones.length >= 30 && d[0].stones.length <= 42);
  }
});
test("generated capture boards have four legal single-liberty groups and empty targets", () => {
  for (let n = 0; n < 200; n++) {
    let b = makeCaptureBoard(random);
    const groups = targets(b);
    assert.equal(groups.length, 4);
    for (const g of groups) {
      assert.equal(b.cells[g.point], 0);
      assert.equal(groupAt(b, g.stones[0]).liberties.length, 1);
      const removed = capture(b, g.point);
      assert.deepEqual(removed, g.stones);
      b = clearStones(b, removed);
      assert.deepEqual(capture(b, g.point), []);
    }
    assert.equal(b.cells.filter((v) => v === 2).length, 0);
  }
});
test("dragon is one connected capturable group of 30–42 stones", () => {
  for (let n = 0; n < 50; n++) {
    const b = makeCaptureBoard(random, true),
      groups = targets(b);
    assert.equal(groups.length, 1);
    assert.ok(groups[0].stones.length >= 30 && groups[0].stones.length <= 42);
    assert.equal(
      capture(b, groups[0].point).length,
      b.cells.filter((v) => v === 2).length,
    );
  }
});
test("cleaning is bounded, idempotent, and can clear every board size", () => {
  cleanSizes.forEach((size, level) => {
    let b = makeCleanBoard(level, random);
    assert.equal(b.size, size);
    const corner = sweep(b, 0, 1);
    assert.ok(corner.every((i) => [0, 1, size, size + 1].includes(i)));
    b = clearStones(b, corner);
    assert.deepEqual(sweep(b, 0, 1), []);
    for (let i = 0; i < size * size; i++)
      if (b.cells[i]) b = clearStones(b, sweep(b, i));
    assert.ok(b.cells.every((v) => v === 0));
  });
});
