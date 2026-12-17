import { useEffect, useRef, useState } from "react";
import { coord, replay } from "../shared/board";
import type { Board } from "../shared/game";
const size = 900;
function layout(b: Board) {
  const { x1, y1, x2, y2 } = b.box;
  const step = size / (Math.max(x2 - x1, y2 - y1) + 1.65);
  const x = (n: number) => size / 2 + (n - (x1 + x2) / 2) * step,
    y = (n: number) => size / 2 + (n - (y1 + y2) / 2) * step;
  return { step, x, y, x1, x2, y1, y2 };
}
function paint(b: Board, line: string[], gear: number[], preview: string) {
  const { step, x, y, x1, x2, y1, y2 } = layout(b),
    dark = gear.includes(2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!,
    grid = replay(b, line).grid;
  const base = c.createLinearGradient(0, 0, 900, 900);
  base.addColorStop(0, dark ? "#638b85" : "#f9dba4");
  base.addColorStop(1, dark ? "#365e59" : "#dba662");
  c.fillStyle = base;
  c.fillRect(0, 0, size, size);
  for (let n = 0; n < 900; n += 3) {
    c.fillStyle = "rgba(100,40,0," + (0.027 + 0.02 * Math.sin(n)) + ")";
    c.fillRect(n, 0, 1, size);
  }
  c.strokeStyle = c.fillStyle = dark ? "#1a302e" : "#795331";
  c.lineWidth = 1.8;
  for (let i = x1; i <= x2; i++) {
    c.beginPath();
    c.moveTo(x(i), y(y1));
    c.lineTo(x(i), y(y2));
    c.stroke();
  }
  for (let j = y1; j <= y2; j++) {
    c.beginPath();
    c.moveTo(x(x1), y(j));
    c.lineTo(x(x2), y(j));
    c.stroke();
  }
  function disc(a: number, b: number, r: number) {
    c.beginPath();
    c.arc(a, b, r, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = x1; i <= x2; i++)
    for (let j = y1; j <= y2; j++) {
      const a = x(i),
        z = y(j),
        q = coord(i, j);
      if ([3, 9, 15].includes(i) && [3, 9, 15].includes(j))
        disc(a, z, step * 0.085);
      if (!grid[q] && q !== preview) continue;
      const black = grid[q] !== "W",
        r = step * 0.468;
      c.save();
      if (q === preview) c.globalAlpha = 0.45;
      const grad = c.createRadialGradient(
        a - r * 0.38,
        z - r * 0.44,
        1,
        a,
        z,
        r,
      );
      grad.addColorStop(0, black ? "#636867" : "#fff");
      grad.addColorStop(
        0.5,
        black ? "#26292c" : gear.includes(1) ? "#b4e9de" : "#faf9f4",
      );
      grad.addColorStop(
        1,
        black ? "#070a0a" : gear.includes(1) ? "#5d9e98" : "#c9c6bd",
      );
      c.fillStyle = grad;
      c.shadowBlur = r * 0.15;
      c.shadowColor = "#35201177";
      c.shadowOffsetY = r * 0.12;
      disc(a, z, r);
      if (q === line.at(-1)) {
        c.shadowColor = "transparent";
        c.fillStyle = "#ed653e";
        disc(a, z, r * 0.22);
      }
      c.restore();
    }
  return canvas;
}
export function Goban({
  b,
  line,
  gear,
  move,
}: {
  b: Board;
  line: string[];
  gear: number[];
  move?: (s: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    [preview, setPreview] = useState(""),
    [renderer, setRenderer] = useState<any>();
  useEffect(() => {
    let alive = true,
      dispose = () => {};
    import("pixi.js")
      .then(async ({ Application, Sprite, Texture }) => {
        if (!alive || !document.createElement("canvas").getContext("webgl2"))
          return;
        const app = new Application();
        await app.init({
          width: size,
          height: size,
          autoStart: false,
          preference: "webgl",
        });
        dispose = () =>
          app.destroy(true, {
            children: true,
            texture: true,
            textureSource: true,
          });
        if (!alive) {
          dispose();
          return;
        }
        const sprite = new Sprite();
        app.stage.addChild(sprite);
        setRenderer({
          draw: (surface: HTMLCanvasElement) => {
            const prev = sprite.texture;
            sprite.texture = Texture.from(surface);
            app.render();
            if (prev !== Texture.EMPTY) prev.destroy(true);
            return app.canvas;
          },
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
      dispose();
    };
  }, []);
  useEffect(() => {
    const image = paint(b, line, gear, preview);
    host.current?.replaceChildren(renderer ? renderer.draw(image) : image);
  }, [b, line, preview, renderer, gear]);
  function at(e: React.PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect(),
      { step, x, y, x1, x2, y1, y2 } = layout(b);
    const i = Math.round(
        (((e.clientX - bounds.left) / bounds.width) * size - x(0)) / step,
      ),
      j = Math.round(
        (((e.clientY - bounds.top) / bounds.height) * size - y(0)) / step,
      );
    return i >= x1 && i <= x2 && j >= y1 && j <= y2 ? coord(i, j) : "";
  }
  return (
    <div
      className="board"
      ref={host}
      onPointerDown={(e) => {
        if (move) {
          e.currentTarget.setPointerCapture(e.pointerId);
          setPreview(at(e));
        }
      }}
      onPointerMove={(e) => {
        if (move && e.buttons) setPreview(at(e));
      }}
      onPointerUp={(e) => {
        setPreview("");
        const s = at(e);
        if (s) move?.(s);
      }}
      onPointerCancel={() => setPreview("")}
    />
  );
}
