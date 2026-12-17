import { useState, useRef, useEffect } from "react";
export function Portrait({
  t,
  save,
  busy,
}: {
  t: (s: string) => string;
  save: (pixels: string) => void;
  busy: boolean;
}) {
  const file = useRef<HTMLInputElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement>(),
    [bad, error] = useState(false),
    [zoom, Z] = useState(1),
    [x, X] = useState(50),
    [y, Y] = useState(50);
  async function choose(f?: File) {
    if (!f) return;
    error(false);
    setImage(undefined);
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 10 * 1024 * 1024) {
      error(true);
      return;
    }
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (img.naturalWidth * img.naturalHeight > 32000000) throw Error();
      X(50);
      Y(50);
      Z(1);
      setImage(img);
    } catch {
      error(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  useEffect(() => {
    if (!image) return;
    const c = canvas.current!.getContext("2d")!,
      w = image.naturalWidth,
      h = image.naturalHeight,
      s = Math.min(w, h) / zoom;
    c.fillStyle = "#faf9f3";
    c.fillRect(0, 0, 96, 96);
    c.imageSmoothingQuality = "high";
    c.drawImage(
      image,
      ((w - s) * x) / 100,
      ((h - s) * y) / 100,
      s,
      s,
      0,
      0,
      96,
      96,
    );
  }, [image, x, y, zoom]);
  function upload() {
    const data = canvas
      .current!.getContext("2d")!
      .getImageData(0, 0, 96, 96).data;
    let rgb = "";
    for (let i = 0; i < data.length; i += 4)
      rgb += String.fromCharCode(data[i], data[i + 1], data[i + 2]);
    save(btoa(rgb));
  }
  return (
    <div className="portrait">
      <input
        hidden
        type="file"
        ref={file}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        disabled={busy}
        className="outline wide"
        onClick={() => file.current?.click()}
      >
        {t("choosePhoto")}
      </button>
      <small className={bad ? "red" : ""}>
        {bad ? t("badPhoto") : t("publicPhoto")}
      </small>
      {image && (
        <>
          <canvas ref={canvas} width="96" height="96" />
          <label>
            ＋
            <input
              aria-label="Zoom"
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={zoom}
              onChange={(e) => Z(+e.target.value)}
            />
          </label>
          <label>
            ↔
            <input
              aria-label="X"
              type="range"
              value={x}
              onChange={(e) => X(+e.target.value)}
            />
          </label>
          <label>
            ↕
            <input
              aria-label="Y"
              type="range"
              value={y}
              onChange={(e) => Y(+e.target.value)}
            />
          </label>
          <button disabled={busy} className="primary" onClick={upload}>
            {t("saveName")}
          </button>
        </>
      )}
    </div>
  );
}
