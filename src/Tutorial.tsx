import { useState } from "react";
import { Goban } from "./Goban";
import { ArrowRight, Check } from "lucide-react";
const examples = [
  { b: ["ab"], w: ["aa"], answer: "ba" },
  {
    b: ["bc", "dc", "cb", "db", "ed", "ce", "de"],
    w: ["cc", "cd", "dd"],
    answer: "bd",
  },
];
export function Tutorial({
  t,
  close,
}: {
  t: (k: string) => string;
  close: () => void;
}) {
  const [n, setN] = useState(0),
    [choice, choose] = useState("");
  const board = examples[n],
    ok = choice === board.answer;
  return (
    <main>
      <small>
        {t("offline")}　{n + 1} / 2
      </small>
      <h2>{t("capture")}</h2>
      <Goban
        b={{ ...board, box: { x1: 0, x2: 6, y1: 0, y2: 6 } }}
        line={ok ? [choice] : []}
        gear={[]}
        move={!ok ? choose : undefined}
      />
      <p>
        {ok ? (
          <>
            <Check size={18} /> {t("solved")}
          </>
        ) : (
          t(choice ? "tip" : "black")
        )}
      </p>
      {ok && (
        <button
          className="primary"
          onClick={() => {
            if (n === 1) {
              localStorage.arenaLesson = "done";
              close();
            } else {
              choose("");
              setN(1);
            }
          }}
        >
          {n === 1 ? t("done") : "2 / 2"} <ArrowRight size={18} />
        </button>
      )}
      <button className="outline wide" onClick={close}>
        {t("back")}
      </button>
    </main>
  );
}
