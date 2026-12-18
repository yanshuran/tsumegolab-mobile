export type RelaxMode = "blast" | "zen" | "clean";
export type RelaxBoard = { size: number; cells: number[] };
export const cleanSizes = [9, 13, 19, 25, 39, 99];
export function neighbors(i: number, size: number) {
  const x = i % size,
    y = Math.floor(i / size);
  return [
    x > 0 ? i - 1 : -1,
    x < size - 1 ? i + 1 : -1,
    y > 0 ? i - size : -1,
    y < size - 1 ? i + size : -1,
  ].filter((n) => n >= 0);
}
export function groupAt(board: RelaxBoard, start: number) {
  const color = board.cells[start];
  const stones = new Set<number>(),
    liberties = new Set<number>();
  if (!color) return { stones: [], liberties: [] };
  const queue = [start];
  stones.add(start);
  for (let n = 0; n < queue.length; n++) {
    for (const i of neighbors(queue[n], board.size)) {
      if (!board.cells[i]) liberties.add(i);
      else if (board.cells[i] === color && !stones.has(i)) {
        stones.add(i);
        queue.push(i);
      }
    }
  }
  return { stones: [...stones], liberties: [...liberties] };
}
export function targets(board: RelaxBoard) {
  const seen = new Set<number>(),
    result: { point: number; stones: number[] }[] = [];
  board.cells.forEach((color, i) => {
    if (color !== 2 || seen.has(i)) return;
    const group = groupAt(board, i);
    group.stones.forEach((n) => seen.add(n));
    if (group.liberties.length === 1)
      result.push({ point: group.liberties[0], stones: group.stones });
  });
  return result;
}
// Independent tiles guarantee connected white groups with exactly one liberty.
export function makeCaptureBoard(
  random = Math.random,
  dragon = false,
): RelaxBoard {
  const size = 13,
    cells = Array<number>(size * size).fill(0),
    board = { size, cells };
  if (dragon) {
    const width = 6 + Math.floor(random() * 2),
      height = 5 + Math.floor(random() * 2);
    for (let y = 3; y < 3 + height; y++)
      for (let x = 3; x < 3 + width; x++) cells[y * size + x] = 2;
    const edge = new Set<number>();
    cells.forEach((v, i) => {
      if (v === 2)
        neighbors(i, size).forEach((n) => {
          if (!cells[n]) edge.add(n);
        });
    });
    const gap = [...edge][Math.floor(random() * edge.size)];
    edge.forEach((i) => {
      if (i !== gap) cells[i] = 1;
    });
    return board;
  }
  for (const oy of [0, 7])
    for (const ox of [0, 7]) {
      const shape = new Set([2 * 5 + 2]),
        count = 2 + Math.floor(random() * 10);
      while (shape.size < count) {
        const edge = [...shape]
          .flatMap((i) => neighbors(i, 5))
          .filter(
            (i) =>
              !shape.has(i) &&
              i % 5 >= 1 &&
              i % 5 <= 3 &&
              Math.floor(i / 5) >= 1 &&
              Math.floor(i / 5) <= 3,
          );
        if (!edge.length) break;
        shape.add(edge[Math.floor(random() * edge.length)]);
      }
      const edge = new Set<number>();
      shape.forEach((i) =>
        neighbors(i, 5).forEach((n) => {
          if (!shape.has(n)) edge.add(n);
        }),
      );
      const gap = [...edge][Math.floor(random() * edge.size)];
      const global = (i: number) =>
        (oy + Math.floor(i / 5)) * size + ox + (i % 5);
      shape.forEach((i) => {
        cells[global(i)] = 2;
      });
      edge.forEach((i) => {
        if (i !== gap) cells[global(i)] = 1;
      });
    }
  return board;
}
export function capture(board: RelaxBoard, point: number) {
  if (point < 0 || point >= board.cells.length || board.cells[point]) return [];
  const groups = targets(board).filter((g) => g.point === point);
  return [...new Set(groups.flatMap((g) => g.stones))];
}
// Blast mode presents one centered shape with a single legal capture point.
export function makeBlastBoard(
  random = Math.random,
  dragon = false,
): RelaxBoard {
  const size = dragon ? 11 : 9;
  const board = { size, cells: Array<number>(size * size).fill(0) };
  const center = Math.floor(size / 2),
    shape = new Set<number>();
  if (dragon) {
    const width = 6 + Math.floor(random() * 2),
      height = 5 + Math.floor(random() * 2);
    const ox = Math.floor((size - width) / 2),
      oy = Math.floor((size - height) / 2);
    for (let y = oy; y < oy + height; y++)
      for (let x = ox; x < ox + width; x++) shape.add(y * size + x);
  } else {
    shape.add(center * size + center);
    const count = 5 + Math.floor(random() * 14);
    while (shape.size < count) {
      const edge = [
        ...new Set([...shape].flatMap((i) => neighbors(i, size))),
      ].filter(
        (i) =>
          !shape.has(i) &&
          i % size >= 2 &&
          i % size < size - 2 &&
          Math.floor(i / size) >= 2 &&
          Math.floor(i / size) < size - 2,
      );
      if (!edge.length) break;
      shape.add(edge[Math.floor(random() * edge.length)]);
    }
  }
  const boundary = [
    ...new Set([...shape].flatMap((i) => neighbors(i, size))),
  ].filter((i) => !shape.has(i));
  const gap = boundary[Math.floor(random() * boundary.length)];
  shape.forEach((i) => {
    board.cells[i] = 2;
  });
  boundary.forEach((i) => {
    if (i !== gap) board.cells[i] = 1;
  });
  return board;
}
export function makeCleanBoard(
  level: number,
  random = Math.random,
): RelaxBoard {
  const size = cleanSizes[Math.min(cleanSizes.length - 1, Math.max(0, level))];
  return {
    size,
    cells: Array.from({ length: size * size }, () =>
      random() < 0.15 ? 0 : random() < 0.5 ? 1 : 2,
    ),
  };
}
export function sweep(board: RelaxBoard, point: number, radius = 1) {
  const x = point % board.size,
    y = Math.floor(point / board.size),
    removed: number[] = [];
  for (let dy = -radius; dy <= radius; dy++)
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = x + dx,
        ny = y + dy;
      if (
        nx >= 0 &&
        nx < board.size &&
        ny >= 0 &&
        ny < board.size &&
        board.cells[ny * board.size + nx]
      )
        removed.push(ny * board.size + nx);
    }
  return removed;
}
export function clearStones(board: RelaxBoard, removed: number[]) {
  const cells = [...board.cells];
  removed.forEach((i) => {
    cells[i] = 0;
  });
  return { ...board, cells };
}
