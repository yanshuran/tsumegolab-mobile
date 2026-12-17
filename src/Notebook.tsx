import { useState } from "react";
import { Goban } from "./Goban";
import { type Study } from "./studyStore";
export function Notebook({
  items,
  t,
  close,
}: {
  items: Study[];
  t: (s: string) => string;
  close: () => void;
}) {
  const [index, I] = useState(0),
    [n, N] = useState(0),
    [miss, F] = useState(false);
  const q = items[index];
  if (!q)
    return (
      <main>
        <p>{t("emptyBook")}</p>
        <button className="outline" onClick={close}>
          {t("back")}
        </button>
      </main>
    );
  const done = n >= q.line.length;
  return (
    <main>
      <small>
        {t("notebook")} · {index + 1}/{items.length} · {t("unrated")}
      </small>
      <h2>{t(done ? "solved" : miss ? "miss" : "black")}</h2>
      <Goban
        b={q.board}
        line={q.line.slice(0, n)}
        gear={[]}
        move={
          done
            ? undefined
            : (s) => {
                if (s !== q.line[n]) {
                  F(true);
                  return;
                }
                F(false);
                N(n + 2);
              }
        }
      />
      <p>{t("studyHint")}</p>
      <div className="line">
        <button
          className="outline"
          onClick={() => {
            N(done ? 0 : q.line.length);
            F(false);
          }}
        >
          {t(done ? "again" : "solution")}
        </button>
        <button
          className="outline"
          onClick={() => {
            I((index + 1) % items.length);
            N(0);
            F(false);
          }}
        >
          {t("nextPuzzle")}
        </button>
      </div>
      <button className="primary" onClick={close}>
        {t("back")}
      </button>
    </main>
  );
}
