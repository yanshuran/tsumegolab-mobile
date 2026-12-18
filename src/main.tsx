import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Swords,
  ScrollText,
  Trophy,
  UserRound,
  Mountain,
  ChevronRight,
  ChevronLeft,
  Coins,
  Globe,
  Star,
  ArrowRight,
  Target,
  BookOpen,
  Check,
  HelpCircle,
  X,
  RotateCcw,
  Award,
  Play,
  Timer,
  Lock,
  ShoppingBag,
  Flame,
} from "lucide-react";
import {
  activityPoints,
  avatarCount,
  correctXP,confirmed, rankBonus, promotionReward, honors,wornHonor,
  dailyPayoutLimit,
  milestones,
  type Result,
  rankIndex,
  label,
  ranks,
  bots,
  goods,
  gearInfo,
  level,
  sum,
  ready,
  exam,
  type Player,
  type Board,
  type Mode,
  type Answer,
} from "../shared/game";
import { Notebook } from "./Notebook";
import { Relax } from "./Relax";
import { SoundSettings, SoundButton } from "./SoundSettings";
import { arenaAudio } from "./audio";
import { readBook, saveStudy, type Study } from "./studyStore";
import { Tutorial } from "./Tutorial";
import { Goban } from "./Goban";
import { RankEmblem } from "./Art";
import { FxLayer } from "./Fx";
import { haptic, initNative } from "./native";
import { decide } from "../shared/board";
import { langs, codes, translate } from "./lang";
import "./style.css";
import "./theme.css";
import "./arena.css";

type Current = {
  id: string;
  mode: Mode;
  bot: number;
  board: Board;
  correct: number;
  index: number;
  count: number;
  goal: number;
  start: number;
  end: number;
  line: string[];
  plan: number[];
  cat: string;
  r: number;
  scored: boolean;
  previous?: boolean;
  variation?: boolean;
};
type State = {
  email: string;
  current: Current | null;
  profile: Player;
  rev: number;
  time: number;
};
type Replay = { board: Board; line: string[]; played: string[]; i: number };
const pages = ["arena", "bots", "quests", "rank", "me"];
const icons = [Swords, Mountain, ScrollText, Trophy, UserRound];
const initialLang = /^zh-(tw|hk|hant)/i.test(navigator.language)
  ? 1
  : /^zh/i.test(navigator.language)
    ? 0
    : /^ja/.test(navigator.language)
      ? 3
      : /^ko/.test(navigator.language)
        ? 4
        : 2;
import { Account, leaveAccount } from "./Account";
window.addEventListener("storage", (e) => {
  if (e.key === "arenaKey" || e.key === null) location.reload();
});
type PackPuzzle = {
  id: number;
  r: number;
  cat: string;
  board: Board;
  tree: Answer;
  fresh: boolean;
};
type Pack = { match: string; puzzles: PackPuzzle[] };
type Local = {
  match: string;
  done: { line: string[]; ok: boolean; variation?: boolean }[];
  line: string[];
};
const token = localStorage.arenaKey || crypto.randomUUID();
localStorage.arenaKey = token;
import { Portrait } from "./Portrait";
function Avatar({ i, portrait,honor=0,frame="" }: { i: number; portrait?: string;honor?:number;frame?:string }) {
 const frameClass=honor?"avatar honor honor"+honor:"avatar"+(frame?" "+frame:"");
  const [failed, fail] = useState("");
  if (portrait && portrait !== failed)
    return (
      <img
        alt=""
        className={frameClass}
        onError={() => fail(portrait)}
        src={(import.meta.env.VITE_API_URL || "") + "/api/portrait/" + portrait}
      />
    );
  if (i === 0)
    return <div className={frameClass + " mascotAvatar"}><img src="/arena-cat.png" alt="" /></div>;
  return (
    <div
      className={frameClass}
      style={{
        background: ["#eed9ab", "#c5dccf", "#ebc2ad", "#c4d5df"][i % 4],
      }}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          fill={["#356757", "#ac5638", "#283f48", "#625478"][i % 4]}
          d="M6 64Q10 42 32 43Q56 42 59 64"
        />
        <path fill="#fff7dc" d="M16 47l20 17h6L25 45m24 2L33 64h-6l14-19" />
        <path
          fill={i % 3 === 1 ? "#d48242" : i % 3 === 0 ? "#353234" : "#fbf3de"}
          d="M12 32 11 8Q20 8 26 16Q32 14 38 16Q44 8 53 8L52 32Q55 49 32 50Q9 49 12 32"
        />
        <path
          fill="#fff6df"
          d="M13 32Q32 33 32 38Q32 33 51 32Q48 48 32 49Q16 48 13 32"
        />
        <path
          fill="none"
          stroke={i % 3 === 0 ? "#efd38e" : "#263632"}
          strokeWidth="2.7"
          strokeLinecap="round"
          d={i % 2 ? "M21 27l5 2m12 0 5-2" : "M23 27v3m18-3v3"}
        />
        <path fill="#1d3931" d="M29 37h6l-3 4z" />
        <circle fill="#edbd6b" cx="32" cy="21" r="2.8" />
      </svg>
    </div>
  );
}
function Stars({ n }: { n: number }) {
  return (
    <span className="stars">
      {[1, 2, 3].map((i) => (
        <Star key={i} size={15} fill={i <= n ? "currentColor" : "none"} />
      ))}
    </span>
  );
}
function Bar({ n, max }: { n: number; max: number }) {
  return (
    <div className="bar">
      <div style={{ width: Math.min(100, (100 * n) / max) + "%" }} />
    </div>
  );
}
type Row = {
 honor:number;
  portrait?: string;
  avatar: number;
  weekly: number;
  skill: number;
  stars: number;
  tab: number;
  name: string;
  pos: number;
  self: number;
  ai: number;
  score: number;
};
type EventRow = { at: number; kind: string; mode: string; delta: number };
const queueKey = token.startsWith("s.") ? "accountPending" : "arenaPending";
function Metrics({
  weekly,
  skill,
  stars,
  gold,
  t,
}: {
  weekly: number;
  skill: number;
  stars: number;
  gold?: number;
  t: (k: string) => string;
}) {
  return (
    <span className="metrics">
      <span title={t("weeklyRank")}>
        <Flame size={14} />
        {weekly}
      </span>
      <span title={t("skill")}>
        <Target size={14} />
        {skill || "—"}
      </span>
      <span title={t("stars")}>
        <Star size={14} fill="currentColor" />
        {stars}
      </span>
      {gold !== undefined && (
        <span className="coin" title={t("hGold")}>
          <Coins size={14} />
          {gold}
        </span>
      )}
    </span>
  );
}
function App() {
  const [notice, flash] = useState<{ id: number; text: string }>();
  useEffect(() => {
    if (notice) {
      const timeout = setTimeout(() => flash(undefined), 2100);
      return () => clearTimeout(timeout);
    }
  }, [notice]);
  const [rows, setRows] = useState<Row[]>([]),
    [events, setEvents] = useState<EventRow[]>([]),
    [tab, setTab] = useState(0),
    [name, setName] = useState(""),
    [offline, setOffline] = useState(!navigator.onLine);
  const refresh = useRef(false),
    retry = useRef(false),
    pageRef = useRef("arena");
  const [lang, L] = useState(Number(localStorage.arenaLang ?? initialLang)),
    t = translate(lang);
  const [book, setBook] = useState<Study[]>();
  async function openBook() {
    try {
      setBook(await readBook());
    } catch {
      E(t("error"));
    }
  }
  const [history, setHistory] = useState<Result[]>([]),
    [past, setPast] = useState<Result>(),
    [lesson, showLesson] = useState(false);
  const [s, S] = useState<State>(),
    [page, P] = useState("arena"),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [now, N] = useState(Date.now()),
    [rep, R] = useState<Replay>(),
    [step, F] = useState(0),
    [mine, M] = useState(false),
    [filter, H] = useState(-1),
    [modal, O] = useState(""),
    [startRank, A] = useState(5),
    [shopOpen, setShopOpen] = useState(false),
    [meTab, setMeTab] = useState(0),
    [pack, setPack] = useState<Pack | undefined>(undefined),
    [local, setLocal] = useState<Local | undefined>(undefined);
  const packRef = useRef<Pack | undefined>(undefined),
    localRef = useRef<Local | undefined>(undefined),
    packReq = useRef(""),
    submitted = useRef(""),
    modalRef = useRef("");
  modalRef.current = modal;
  const offset = useRef(0),
    pending = useRef(false),
    ref = useRef<State | undefined>(undefined);
  function nav(k: string) {
    if (pageRef.current !== k) arenaAudio.play("navigate");
    setPast(undefined);
    pageRef.current = k;
    P(k);
    O("");
    R(undefined);
    window.scrollTo(0, 0);
  }
  function saveLocal(v: Local) {
    localRef.current = v;
    setLocal(v);
    try {
      localStorage.setItem("arenaLocal:" + v.match, JSON.stringify(v));
    } catch {}
  }
  function clearLocal(match?: string) {
    if (match) {
      try {
        localStorage.removeItem("arenaLocal:" + match);
      } catch {}
    }
    localRef.current = undefined;
    setLocal(undefined);
  }
  function readLocal(match: string): Local | undefined {
    try {
      const raw = localStorage.getItem("arenaLocal:" + match);
      if (!raw) return undefined;
      const v = JSON.parse(raw) as Local;
      return v && v.match === match && Array.isArray(v.done)
        ? { ...v, line: Array.isArray(v.line) ? v.line : [] }
        : undefined;
    } catch {
      return undefined;
    }
  }
  function sendAnswers(match: string, lines: string[][]) {
    if (submitted.current === match) return;
    submitted.current = match;
    const go = () => {
      if (pending.current) {
        setTimeout(go, 50);
        return;
      }
      request("answers", { lines });
    };
    setTimeout(go, 0);
  }
  function localMove(coord: string) {
    const cur = ref.current?.current,
      pk = packRef.current,
      lc = localRef.current;
    if (!cur || !pk || !lc || pk.match !== cur.id || lc.match !== cur.id)
      return;
    const pz = pk.puzzles[lc.done.length];
    if (!pz) return;
    let step;
    try {
      step = decide(pz.board, pz.tree, lc.line, coord);
    } catch {
      haptic("error");
      arenaAudio.play("error");
      flash({ id: Date.now(), text: t("illegal") });
      return;
    }
    if (!step.done) {
      haptic("tap");
      arenaAudio.play("stone");
      saveLocal({ ...lc, line: step.line });
      return;
    }
    const done = [
      ...lc.done,
      { line: step.line, ok: step.ok, variation: step.variation },
    ];
    saveLocal({ match: lc.match, done, line: [] });
    haptic(step.ok ? "ok" : "error");
    arenaAudio.play(step.ok ? "success" : "error");
    flash({ id: Date.now(), text: step.ok ? "✓ " + t("solved") + " +1" : t("miss") });
    if (done.length >= cur.count)
      sendAnswers(
        lc.match,
        done.map((d) => d.line),
      );
  }
  function localPass() {
    const cur = ref.current?.current,
      pk = packRef.current,
      lc = localRef.current;
    if (!cur || !pk || !lc || pk.match !== cur.id || lc.match !== cur.id)
      return;
    if (lc.done.length >= pk.puzzles.length) return;
    const done = [
      ...lc.done,
      { line: [], ok: false, variation: false },
    ];
    saveLocal({ match: lc.match, done, line: [] });
    haptic("tap");
    flash({ id: Date.now(), text: t("pass") });
    if (done.length >= cur.count)
      sendAnswers(
        lc.match,
        done.map((d) => d.line),
      );
  }
  async function request(action: string, props: Record<string, unknown> = {}) {
    if (pending.current) {
      if (action === "boards" || action === "history") refresh.current = true;
      return;
    }
    const saved = localStorage.getItem(queueKey);
    if (saved) {
      if (action !== "load") return;
      const queued = JSON.parse(saved);
      action = queued.action;
      props = queued.props;
    }
    if (
      ["move", "pass", "answers", "review", "rename", "avatar"].includes(action) &&
      !saved
    ) {
      props = { ...props, rev: ref.current?.rev };
      localStorage.setItem(queueKey, JSON.stringify({ action, props }));
    }
    pending.current = true;
    B(true);
    E("");
    try {
      const response = await fetch(
        (import.meta.env.VITE_API_URL || "") + "/api/play",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action, rev: ref.current?.rev, ...props }),
          signal: AbortSignal.timeout(15000),
        },
      );
      const data = (await response.json()) as State &
        Replay & {
          error?: string;
          history: Result[];
          rows: Row[];
          events: EventRow[];
        };
      if (localStorage.arenaKey !== token) return;
      if (response.status === 401) {
        localStorage.removeItem(queueKey);
        leaveAccount(true);
        return;
      }
      if (response.status >= 500) throw Error();
      localStorage.removeItem(queueKey);
      retry.current = false;
      setOffline(false);
      if (data.rows) {
        setRows(data.rows);
        return;
      }
      if (data.error && saved && !ref.current) {
        setTimeout(() => request("load"), 0);
        return;
      }
      if (data.error === "badName") {
        E(t("badName"));
        return;
      }
      if (data.error === "stale") {
        setTimeout(() => request("load"), 1);
        return;
      }
      if (data.error) {
        E(
          t(
            data.error === "illegal" || data.error === "empty"
              ? data.error
              : "error",
          ),
        );
        if (data.error === "empty") O("");
        return;
      }
      if (data.history) {
        setEvents(data.events);
        setHistory(data.history);
        if (pageRef.current === "me") setTimeout(() => request("boards"), 0);
        return;
      }
      if (action === "pack" && (data as unknown as Pack).puzzles) {
        const pk = (data as unknown as Pack)!;
        packRef.current = pk;
        setPack(pk);
        const cur = ref.current?.current;
        let lc = readLocal(pk.match);
        if (!lc && cur && cur.id === pk.match && cur.index === 0)
          lc = { match: pk.match, done: [], line: cur.line ?? [] };
        if (lc && cur && cur.id === pk.match && cur.mode !== "place") {
          localRef.current = lc;
          setLocal(lc);
          if (lc.done.length >= cur.count && pk.puzzles.length >= cur.count) {
            saveLocal(lc);
            sendAnswers(
              lc.match,
              lc.done.map((d) => d.line),
            );
          }
        }
        return;
      }
      if (action === "replay" && data.board) {
        const it = res?.items[Number(props.i)];
        if (it)
          saveStudy({ board: data.board, line: data.line, id: it.id }).catch(
            () => E(t("error")),
          );
        R({ ...data, i: Number(props.i) });
        M(false);
        F(0);
        window.scrollTo(0, 0);
        return;
      }
      const prev = ref.current;
      ref.current = data;
      S(data);
      if (data.current) {
        if (localRef.current && localRef.current.match !== data.current.id)
          clearLocal(localRef.current.match);
        if (packRef.current && packRef.current.match !== data.current.id) {
          packRef.current = undefined;
          setPack(undefined);
        }
      } else if (packRef.current) {
        clearLocal(packRef.current.match);
        packRef.current = undefined;
        setPack(undefined);
        submitted.current = "";
      }
      if (action === "rename" || action === "avatar") O("");
      const old = prev?.current,
        next = data.current,
        after = data.profile;
      if (prev && old && (action === "move" || action === "pass")) {
        const end =
          !next &&
          after.last?.id === old.id &&
          after.last.items.length === old.index + 1;
        if ((next?.id === old.id && next.index === old.index + 1) || end) {
          const solved = next ? next.previous : after.last?.items.at(-1)?.ok;
          arenaAudio.play(solved ? "success" : "error");
          const delta =
            Math.round(after.skill.rating) -
            Math.round(prev.profile.skill.rating);
          const parts = [
            solved
              ? "✓ " + t("solved") + " +1"
              : t(action === "pass" ? "pass" : "miss"),
          ];
          if (delta)
            parts.push(t("skill") + " " + (delta > 0 ? "+" : "") + delta);
          if (
            next &&
            solved &&
            old.mode === "ai" &&
            prev.profile.daily < dailyPayoutLimit
          )
            parts.push(t("pendingXP") + " +" + correctXP + " XP");
          if (end) {
            const xp = after.xp - prev.profile.xp,
              gold = after.gold - prev.profile.gold,
              points =
                after.week === prev.profile.week
                  ? after.weekly - prev.profile.weekly
                  : 0;
            if (xp) parts.push("+" + xp + " XP");
            if (gold) parts.push("+" + gold + " " + t("coinsUnit"));
            if (points > 0) parts.push(t("activityScore") + " +" + points);
            if (after.last?.star) parts.push("+" + after.last.star + " ★");
            if (level(after.xp).n > level(prev.profile.xp).n)
              parts.push("↑ Lv." + level(after.xp).n);
          }
          flash({ id: data.rev, text: parts.join("  ·  ") });
        }
      }
      if (!data.current && ["rank", "me"].includes(pageRef.current))
        setTimeout(
          () => request(pageRef.current === "me" ? "history" : "boards"),
          0,
        );
      offset.current = data.time - Date.now();
      N(data.time);
      if (data.current) {
        if (!prev?.current) arenaAudio.play("start");
        O("");
        R(undefined);
        if (!prev?.current) nav("arena");
        if (
          data.current.mode !== "place" &&
          packRef.current?.match !== data.current.id &&
          packReq.current !== data.current.id
        ) {
          packReq.current = data.current.id;
          setTimeout(() => request("pack"), 0);
        }
      } else if (prev?.current) {
        if (action !== "quit") arenaAudio.play(after.last?.win ? "reward" : "complete");
        if (action === "answers" && after.last?.win) haptic("win");
        nav(action === "quit" ? "arena" : "result");
      }
    } catch {
      retry.current = true;
      setOffline(true);
      E(t("error"));
      if (action === "pack") packReq.current = "";
    } finally {
      pending.current = false;
      B(false);
      if (refresh.current) {
        refresh.current = false;
        if (!ref.current?.current && ["me", "rank"].includes(pageRef.current))
          setTimeout(
            () => request(pageRef.current === "me" ? "history" : "boards"),
            0,
          );
      }
    }
  }
  const p = s?.profile!,
    g = s?.current,
    res = past ?? p?.last;
  const previousModal = useRef("");
  useEffect(() => {
    if (page !== "relax") arenaAudio.setScene(g || rep ? "play" : "lobby");
  }, [page, !!g, !!rep]);
  useEffect(() => {
    if (previousModal.current !== modal) arenaAudio.play(modal ? "open" : "close");
    previousModal.current = modal;
    arenaAudio.overlay("main-modal", !!modal);
    return () => arenaAudio.overlay("main-modal", false);
  }, [modal]);
  useEffect(() => {
    if (sessionStorage.relogin) {
      nav("me");
      delete sessionStorage.relogin;
    }
    request("load");
    const sync = () => {
      if (!document.hidden) request("load");
    };
    document.addEventListener("visibilitychange", sync);
    const disconnected = () => {
      retry.current = true;
      setOffline(true);
    };
    window.addEventListener("online", sync);
    window.addEventListener("offline", disconnected);
    const timer = setInterval(() => {
      if (retry.current && navigator.onLine) sync();
    }, 6000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", disconnected);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    let dispose = () => {};
    initNative(() => {
      if (arenaAudio.hasOverlay("sound-panel")) {
        window.dispatchEvent(new Event("arena:close-sound"));
        return true;
      }
      if (modalRef.current) {
        O("");
        return true;
      }
      if (pageRef.current !== "arena") {
        nav("arena");
        return true;
      }
      return false;
    }).then((fn) => {
      dispose = fn || (() => {});
    });
    return () => dispose();
  }, []);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.(
        "button:not(:disabled)",
      );
      if (el && !el.closest(".relaxApp")) haptic("tap");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let current: HTMLElement | null = null;
    const reset = () => {
      if (current) {
        current.style.removeProperty("--rx");
        current.style.removeProperty("--ry");
        current.style.removeProperty("--mx");
        current.style.removeProperty("--my");
        current = null;
      }
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.(
        ".modeCard",
      ) as HTMLElement | null;
      if (!el) {
        reset();
        return;
      }
      if (current && current !== el) reset();
      current = el;
      const b = el.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width;
      const y = (e.clientY - b.top) / b.height;
      el.style.setProperty("--ry", ((x - 0.5) * 9).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - y) * 9).toFixed(2) + "deg");
      el.style.setProperty("--mx", Math.round(x * 100) + "%");
      el.style.setProperty("--my", Math.round(y * 100) + "%");
    };
    const out = (e: PointerEvent) => {
      const from = (e.target as HTMLElement | null)?.closest?.(".modeCard");
      const to = (e.relatedTarget as HTMLElement | null)?.closest?.(".modeCard");
      if (from && from !== to) reset();
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerout", out);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", out);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = codes[lang];
    localStorage.arenaLang = lang;
    document.title = t("title") + " · GO ARENA";
  }, [lang]);
  useEffect(() => {
    if (!g) return;
    const tick = setInterval(() => N(Date.now() + offset.current), 250);
    return () => clearInterval(tick);
  }, [g?.id]);
  useEffect(() => {
    if (g && now >= g.end && !busy && !error) request("load");
  }, [!!g && now >= g.end, busy, error]);
  useEffect(() => {
    if (!g && ["me", "rank"].includes(page))
      request(page === "me" ? "history" : "boards");
  }, [page]);
  useEffect(() => {
    if (error === t("illegal")) {
      const id = setTimeout(() => E(""), 1250);
      return () => clearTimeout(id);
    }
  }, [error, lang]);
  useEffect(() => {
    const cur = s?.current,
      lc = localRef.current;
    if (!cur || !lc || lc.match !== cur.id || cur.mode === "place") return;
    if (now < cur.end || submitted.current === cur.id) return;
    if (lc.done.length) sendAnswers(lc.match, lc.done.map((d) => d.line));
    else if (!pending.current) request("load");
  }, [now, s]);
  if (page === "relax") return <Relax close={() => nav("arena")} />;
  if (book)
    return <Notebook items={book} t={t} close={() => setBook(undefined)} />;
  if (lesson)
    return (
      <Tutorial
        t={t}
        close={() => {
          showLesson(false);
          O("");
        }}
      />
    );
  const warning = (offline || error) && (
    <button
      className="warning"
      onClick={() => {
        E("");
        request("load");
      }}
    >
      {offline ? t("syncing") : error}
      {error === t("error") ? " · " + t("retry") : ""}
    </button>
  );
  if (!s)
    return (
      <div className="splash">
        <span className="splashHill h1" aria-hidden="true" />
        <span className="splashHill h2" aria-hidden="true" />
        <span className="splashStone b" aria-hidden="true" />
        <span className="splashStone w" aria-hidden="true" />
        <span className="splashSpark ps1" aria-hidden="true">✦</span>
        <span className="splashSpark ps2" aria-hidden="true">✧</span>
        <span className="splashSpark ps3" aria-hidden="true">✦</span>
        <img className="splashSeal" src="/seal.svg" alt="" />
        <h1>GO ARENA</h1>
        <p>{t("title")}</p>
        <div className="splashDots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        {warning}
        {offline && <button className="outline" onClick={() => nav("relax")}>{t("offlinePlay")}</button>}
      </div>
    );
  const start = (mode: Mode, bot = 0) =>
    request("start", { mode, bot, rank: startRank });
  const lv = level(p.xp),
    idx = rankIndex(p.skill.rating),
    bot = bots.find((b) => b.r === idx)!,
    total = sum(p.stars);
  const activity = activityPoints(p);
  const title = (key: string) => <h2>{t(key)}</h2>;
  const top = (text: string, back: () => void) => (
    <div className="line playtop">
      <button className="round" onClick={back}>
        <ChevronLeft />
      </button>
      <strong>{text}</strong>
      <SoundButton />
      <button className="round" onClick={() => O("help")}>
        <HelpCircle />
      </button>
    </div>
  );
  const cardBot = (b: typeof bot, n: number, ranked = false) => (
    <button
      key={b.i}
      className="row botRow"
      disabled={busy}
      onClick={() => start("ai", b.i)}
    >
      {ranked && <b className="number">{n + 1}</b>}
      <Avatar i={b.i} />
      <span className="grow">
        <b>
          {b.name} <em>AI</em>
        </b>
        <small>
          {label(b.r)} · {t(["calm", "fast", "steady"][b.style])}
        </small>
      </span>
      <Stars n={p.stars[b.i]} />
      <ChevronRight size={17} />
    </button>
  );
  const actions = (
    <div className="twocol">
      <button
        className="panel shortcut"
        onClick={() => (!p.placed && p.rated < 30 ? O("place") : nav("me"))}
      >
        <span className="art3d" aria-hidden="true">🎯</span>
        <b>{t(!p.placed && p.rated < 30 ? "test" : "skill")}</b>
        <small>
          {!p.rated
            ? "10 · 05:00"
            : label(idx) + " · " + Math.round(p.skill.rating)}
        </small>
        <ChevronRight />
      </button>
      <button className="panel shortcut" onClick={() => start("practice")}>
        <span className="art3d" aria-hidden="true">📖</span>
        <b>{t("practice")}</b>
        <small>{t("unrated")}</small>
        <ChevronRight />
      </button>
    </div>
  );
  const focus = ready(p);
  const worn=wornHonor(p);
  const gearT=(key:string)=>t(({bamboo:"frame",celadon:"jade",nightrain:"night"} as Record<string,string>)[key]||key);
  const frameKey=!worn?gearInfo.find((g,i)=>g.kind==="frame"&&p.equipped.includes(i))?.key:undefined;
  const frameClass=frameKey?"frame-"+frameKey:"";
  const rewardPreview=(target:number)=>{
    const reward=promotionReward(target);
    return <div className="rewardPreview">
    <div className="line"><span>{t("promotionPrize")}</span><b>+{reward.xp} XP　+{reward.gold} <Coins size={15}/></b></div>
    <div className="line"><span>{t("boost")}</span><b>+{rankBonus(target-1)}% → +{rankBonus(target)}%</b></div>
    <small>{label(target)} · {t("rankBadge")}</small>
    {honors.includes(target)&&<div className="line"><Avatar i={p.avatar} portrait={p.portrait} honor={target}/><b>{t("honor"+target)}</b><small>{t("honorSet")}</small></div>}
    </div>
  };
  const tasks = [
    ["game1", p.daily > 0, 30],
    ["look", p.review, 30],
    ["game2", p.daily >= 2, 40],
  ] as const;
  const progress = (
    <section className="panel dailyPanel">
      <div className="line">
        <b>
          <Flame size={18} /> {t("daily")}
        </b>
        <strong>{activity} / 100</strong>
      </div>
      <Bar n={activity} max={100} />
      {tasks.map(([k, done, v]) => (
        <button
          key={k}
          className="row small"
          disabled={done || busy}
          onClick={() =>
            k === "look" && res?.valid && res.mode === "ai"
              ? nav("result")
              : start("ai", bot.i)
          }
        >
          {done ? <Check size={18} /> : <span className="dot" />}
          <span className="grow">{t(k)}</span>
          <small>+{v}</small>
          {!done && <ChevronRight size={16} />}
        </button>
      ))}
      <small>
        100 / 100　 +40 XP　 +30 <Coins size={14} />
      </small>
    </section>
  );
  function promotionCard() {
    const target = p.cert + 1,
      placing = p.cert < 0,
      capped = target >= ranks.length;
    const [count, goal] = exam(target);
    const threshold = ranks[target]?.rating ?? 0;
    const gap = Math.max(0, Math.ceil(threshold - p.skill.rating));
    const calibration = Math.min(p.rated, 30);
    const needPlace = !p.placed && p.rated < 30;
    return (
      <section className="panel promotion">
        <span className="promoArt" aria-hidden="true">👑</span>
        <div className="line">
          <b>
            <Award size={19} /> {t("promote")}
          </b>
          <strong>
            {placing
              ? t("test")
              : capped
                ? label(p.cert)
                : label(p.cert) + " → " + label(target)}
          </strong>
        </div>
        {(p.rated < 30 || !capped) && (
          <>
            <div className="line">
              <span>{t("trial")}</span>
              <b>
                {calibration} / 30 {calibration === 30 ? "✓" : ""}
              </b>
            </div>
            {p.rated < 30 && (
              <>
                <Bar n={calibration} max={30} />
                <small>{t("calibrateHint")}</small>
              </>
            )}
          </>
        )}
        {capped && p.rated >= 30 && <p>{t("max")}</p>}
        {!placing && !capped && (
          <>
            <div className="line">
              <span>{t("hSkill")}</span>
              <b>
                {Math.floor(p.skill.rating)} / {threshold}{" "}
                {gap === 0 ? "✓" : ""}
              </b>
            </div>
            {gap > 0 && (
              <small>
                {t("ratingShort")} {gap}
              </small>
            )}
            {p.retry > 0 && (
              <div className="line">
                <span>{t("newq")}</span>
                <b>{p.retry}</b>
              </div>
            )}
            <div className="line">
              <span>{t("required")}</span>
              <b>
                {goal} / {count}
              </b>
            </div>
            <div className="line">
              <span>
                <Timer size={15} />{" "}
                {String(Math.floor(count / 2)).padStart(2, "0")}:
                {count % 2 ? "30" : "00"}
              </span>
              <span>{label(target)} · {count} {t("newPuzzles")}</span>
            </div>
            {rewardPreview(target)}
          </>
        )}
        {(!capped || p.rated < 30) && (
          <button
            disabled={busy}
            className={focus ? "primary" : "outline wide"}
            onClick={() =>
              focus ? O("exam") : needPlace ? O("place") : start("ai", bot.i)
            }
          >
            {t(focus ? "beginPromo" : needPlace ? "test" : "trainSkill")}
            <ArrowRight size={16} />
          </button>
        )}
      </section>
    );
  }
  const promo = promotionCard();
  function home() {
    const questTodo = !p.review || p.daily < 2;
    const needPlace = !p.placed && p.rated < 30;
    const target = p.cert + 1,
      placing = p.cert < 0,
      capped = target >= ranks.length;
    const [count, goal] = exam(target);
    const promoSub = placing
      ? t("test")
      : capped
        ? label(p.cert)
        : label(p.cert) + " → " + label(target);
    const testSub = needPlace
      ? "10 · 05:00"
      : label(idx) + " · " + Math.round(p.skill.rating);
    return (
      <>
        <div className="arenaBrand">
          <span className="brandStones" aria-hidden="true"><i /><i /></span>
          <div><b>GO ARENA</b><span>{t("title")}</span><small className="arenaVersion">v1.4.0</small></div>
          <span className="brandLaurel" aria-hidden="true">✦</span>
        </div>
        <div className="lobbyLayout v2">
          <aside className="lobbySide">
            <div className="lobbyRail v2">
              <button onClick={() => nav("bots")}>
                <span className="railOrb o1" aria-hidden="true">🤖</span>
                <b>{t("bots")}</b>
                <small>60 AI</small>
              </button>
              <button onClick={() => nav("quests")}>
                <span className="railOrb o2" aria-hidden="true">🎁</span>
                <b>{t("quests")}</b>
                <small>{activity} / 100</small>
                {questTodo && <i className="railDot" />}
              </button>
              <button onClick={() => nav("rank")}>
                <span className="railOrb o3" aria-hidden="true">🏆</span>
                <b>{t("rank")}</b>
                <small>★ {total}</small>
              </button>
              <button onClick={() => nav("me")}>
                <span className="railOrb o4" aria-hidden="true">🛍️</span>
                <b>{t("shop")}</b>
                <small>🪙 {p.gold}</small>
              </button>
            </div>
          </aside>
          <div className="lobbyCenter v2">
            <div className="modeGrid">
              <button
                className="modeCard classic"
                disabled={busy}
                onClick={() => start("ai", bot.i)}
              >
                <span className="modeTag">✦ {t("sub")} ✦</span>
                <div className="classicArt" aria-hidden="true" />
                <h2>{t("classic")}</h2>
                <p>
                  AI · {bot.name} · {label(bot.r)}
                </p>
              </button>
              <button
                className="modeCard lightning"
                onClick={() => (needPlace ? O("place") : nav("me"))}
              >
                <span className="modeTag">{t("sub")}</span>
                <span className="modeEmoji" aria-hidden="true">🎯</span>
                <h3>{t(needPlace ? "test" : "skill")}</h3>
                <small>{testSub}</small>
              </button>
              <button
                className="modeCard tsumego"
                disabled={busy}
                onClick={() => start("practice")}
              >
                <span className="modeTag">∞ · {t("unrated")}</span>
                <span className="modeEmoji" aria-hidden="true">📖</span>
                <h3>{t("practice")}</h3>
                <small>{t("unrated")}</small>
              </button>
              <button
                className={"modeCard global" + (focus ? " ready" : "")}
                disabled={busy}
                onClick={() =>
                  focus ? O("exam") : needPlace ? O("place") : start("ai", bot.i)
                }
              >
                <span className="modeTag">
                  {t("boost")} +{rankBonus(confirmed(p))}%
                </span>
                <span className="modeEmoji" aria-hidden="true">👑</span>
                <h3>{t("promote")}</h3>
                <small>
                  {promoSub}
                  {!placing && !capped
                    ? ` · ${goal}/${count}`
                    : ""}
                </small>
              </button>
              <button className="modeCard ai" onClick={() => nav("bots")}>
                <span className="modeTag">{t("ai")}</span>
                <span className="modeEmoji" aria-hidden="true">🤖</span>
                <h3>{t("bots")}</h3>
                <small>60 AI · {t("stars")} {total}/180</small>
              </button>
              <button className="modeCard team" onClick={() => nav("quests")}>
                <span className="modeTag">
                  {t("daily")} · {activity} / 100
                </span>
                <span className="modeEmoji" aria-hidden="true">🎁</span>
                <h3>{t("quests")}</h3>
                <small>
                  {t("weekly")} {Math.min(4, p.days)}/4
                </small>
              </button>
              <button className="modeCard room" onClick={() => nav("relax")}>
                <span className="modeTag">ZEN · CRUSH · RELAX</span>
                <span className="modeEmoji" aria-hidden="true">✨</span>
                <h3>{t("relax")}</h3>
                <small>{t("relaxSub")}</small>
              </button>
              <button className="modeCard notebook" onClick={openBook}>
                <span className="modeEmoji" aria-hidden="true"><BookOpen /></span>
                <h3>{t("notebook")}</h3>
                <small>{t("review")}</small>
              </button>
            </div>
            {!p.rated && !localStorage.arenaLesson && (
              <button className="row tutorial" onClick={() => showLesson(true)}>
                <Play size={16} />
                <span className="grow">
                  {t("tutorial")} · {t("capture")}
                </span>
                <ChevronRight size={16} />
              </button>
            )}
            {res && (
              <button className="row panel" onClick={() => nav("result")}>
                <RotateCcw />
                {t("replay")} <span className="grow" />
                {res.correct}/{res.items.length}
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
        <div className="arenaStatus">
          <button className="dailyRibbon" onClick={() => nav("quests")}>
            <ScrollText aria-hidden="true" />
            <b>{t("daily")} · {t("game2")}</b>
            <span>{Math.min(p.daily, 2)} / 2</span>
            <span className="ribbonProgress" aria-hidden="true"><i style={{ width: `${Math.min(p.daily, 2) * 50}%` }} /></span>
            <ChevronRight aria-hidden="true" />
          </button>
          <button className="rankRibbon" onClick={() => nav("rank")}><Trophy aria-hidden="true" /><b>{t("rank")}</b><span>★ {total}</span></button>
        </div>
        <div className="lobbySpacer" aria-hidden="true" />
        <button
          className="gold lobbyStart"
          disabled={busy}
          onClick={() => start("ai", bot.i)}
        >
          <span className="qsText">
            <small>
              AI · {bot.name} · {label(bot.r)}
            </small>
            <b>{t("quick")}</b>
          </span>
          <span className="qgo" aria-hidden="true">
            <Play size={18} fill="currentColor" />
          </span>
        </button>
      </>
    );
  }
  function quest() {
    const goals = [
      "game1",
      "opponents",
      "look",
      "opponents",
      "game2",
      "after",
      "game1",
    ];
    return (
      <>
        {title("quests")}
        <section className="panel dark">
          <div className="line">
            <b>{t("mission")}</b>
            <b>{p.chapter}/7</b>
          </div>
          <Bar n={p.chapter} max={7} />
          {t(p.chapterDone || p.chapter === 7 ? "done" : goals[p.chapter])}{" "}
          {p.chapter === 1 || p.chapter === 3
            ? " · " + p.played.length + "/" + (p.chapter === 1 ? 2 : 3)
            : ""}
          <small>
            +50 XP　+30 <Coins size={14} />
          </small>
        </section>
        {progress}
        <section className="panel">
          <div className="line">
            <b>{t("weekly")}</b>
            <strong>{Math.min(4, p.days)}/4</strong>
          </div>
          <Bar n={p.days} max={4} />
          <small>
            +100 XP　+100 <Coins size={14} />
          </small>
        </section>
        <p>
          {t("reward")} · {Math.max(0, dailyPayoutLimit - p.daily)}
        </p>
      </>
    );
  }
  function list(ranked: boolean) {
    const arr = ranked
      ? [...bots].reverse()
      : bots.filter((b) => filter === -1 || filter === b.r);
    return (
      <>
        {title(ranked ? "competitors" : "ai")}
        <section className="panel dark">
          <div className="line">
            <b>{t("stars")}</b>
            <strong>★ {total} / 180</strong>
          </div>
          <Bar n={total} max={180} />
          <small>{t("starRule")}</small>
        </section>
        {!ranked && (
          <select value={filter} onChange={(e) => H(+e.target.value)}>
            <option value={-1}>{t("all")} · 60</option>
            {ranks.map((r, i) => (
              <option key={i} value={i}>
                {label(i)}
              </option>
            ))}
          </select>
        )}
        <section className="panel compact">
          {arr.map((b, i) => cardBot(b, i, ranked))}
        </section>
      </>
    );
  }
  function profile() {
    const scores = p.history.map((a) => a[1]),
      low = Math.min(...scores) - 50,
      high = Math.max(...scores) + 50;
    const bad = [
      "debut",
      "review",
      "victory",
      "collector",
      "perfect",
      "friends",
      "graduate",
      "grove",
      ...Object.entries(milestones).flatMap(([k, tiers]) =>
        tiers.map((n) => k + " " + n),
      ),
      ...p.badges.filter((x) => x.startsWith("rank ")),
    ];
    const winRate = p.completed ? Math.round((100 * p.wins) / p.completed) : 0;
    const myRank = rows.find((x) => x.self && x.tab === 1)?.pos;
    const certLabel = p.cert >= 0 ? label(p.cert) : label(idx);
    return (
      <>
        <div className="line">
          {title("me")}
          <button className="outline" onClick={() => O("help")}>
            {t("guide")}
          </button>
        </div>
        <div className="profileLayout">
          <aside className="profileTabs">
            {[
              ["tabInfo", "📋"],
              ["tabRecord", "📈"],
              ["tabHonor", "🏆"],
              ["tabShop", "🛍️"],
            ].map(([k, ic], i) => (
              <button
                key={k}
                className={meTab === i ? "active" : ""}
                onClick={() => setMeTab(i)}
              >
                <span aria-hidden="true">{ic}</span>
                {t(k)}
              </button>
            ))}
          </aside>
          <div className="profileContent">
            {meTab === 0 && (
              <>
                <section className="panel profileCard">
                  <div className="profileHead">
                    <button
                      className="avatarEdit"
                      onClick={() => O("avatar")}
                      aria-label={t("avatar")}
                    >
                      <Avatar i={p.avatar} portrait={p.portrait} honor={worn} frame={frameClass}/>
                      <small>{t("avatar")}</small>
                    </button>
                    <div className="profileMeta">
                      <b style={{ overflowWrap: "anywhere" }}>{p.nickname}</b>
                      <div className="profileTags">
                        <span className="tagGold">🪙 {p.gold}</span>
                        <span className="tagBlue">🏅 {label(idx)}</span>
                        <span className="tagViolet">Lv.{lv.n}</span>
                      </div>
                    </div>
                    <button
                      className="outline profileRename"
                      onClick={() => {
                        setName(p.nickname);
                        O("rename");
                      }}
                    >
                      {t("rename")}
                    </button>
                  </div>
                  <div className="profileBody">
                    <div className="emblem">
                      <RankEmblem className="rankEmblemSvg" />
                      <b>{certLabel}</b>
                      <div className="pts">⭐ {total} / 180</div>
                      <div className="rankProg">
                        <i style={{ width: Math.min(100, (100 * total) / 180) + "%" }} />
                      </div>
                    </div>
                    <div className="profileStats">
                      <div>
                        <small>🌐 {t("globalRank")}</small>
                        <b>{myRank ? "#" + myRank : "—"}</b>
                      </div>
                      <div>
                        <small>📈 {t("winRate")}</small>
                        <b>{winRate}%</b>
                      </div>
                      <div>
                        <small>🎯 {t("totalGames")}</small>
                        <b>{p.completed}</b>
                      </div>
                      <div>
                        <small>🔥 {t("bestStreak")}</small>
                        <b>{p.bestStreak ?? 0}</b>
                      </div>
                      <div>
                        <small>⭐ {t("hStars")}</small>
                        <b>{total} / 180</b>
                      </div>
                      <div>
                        <small>🪙 {t("hGold")}</small>
                        <b>{p.gold}</b>
                      </div>
                      <div>
                        <small>🏅 {t("cert")}</small>
                        <b>
                          {p.cert >= 0 ? label(p.cert) : "—"}{" "}
                          {p.rated < 30 && <em>{t("temp")}</em>}
                        </b>
                      </div>
                      <div>
                        <small>🔥 {t("hWeekly")}</small>
                        <b>{p.weekly} / 700</b>
                      </div>
                    </div>
                  </div>
                  <p className="boostLine">
                    {t("boost")} <b>+{rankBonus(confirmed(p))}%</b>
                  </p>
                  {!s?.email && (
                    <p>
                      <small>{t("guestNote")}</small>
                    </p>
                  )}
                  <details>
            <summary>{t("logs")}</summary>
            {events.map((e) => (
              <div className="line record" key={e.at}>
                <small>
                  {new Date(e.at).toLocaleString(codes[lang], {
                    month: "numeric",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </small>
                <span>
                  {e.mode
                    ? (e.mode === "ai"
                        ? "AI"
                        : t(
                            (
                              { place: "test", exam: "promote" } as Record<
                                string,
                                string
                              >
                            )[e.mode] ?? e.mode,
                          )) + " · "
                    : ""}
                  {t("log_" + e.kind)}
                </span>
                <b>
                  {e.delta > 0 ? "+" : ""}
                  {e.delta || ""}
                </b>
              </div>
            ))}
          </details>
                </section>
                <Account
          token={token}
          email={s?.email || ""}
          t={t}
          lang={lang}
          blocked={busy || offline || !!localStorage.getItem(queueKey)}
        />
                <section className="panel dark">
          <div className="line">
            <b>
              Lv.{lv.n} {lv.prestige ? "★" + lv.prestige : ""}
            </b>
            <span>{lv.max ? lv.x + " / " + lv.max : p.xp} XP</span>
          </div>
          <Bar n={lv.x} max={lv.max || 1} />
          <div className="line">
            <div>
              {t("skill")}
              <h2>
                {label(idx)} · {Math.round(p.skill.rating)}
              </h2>
            </div>
            <div>
              {t("cert")}
              <h2>
                {label(p.cert)} {p.rated < 30 && <em>{t("temp")}</em>}
              </h2>
            </div>
          </div>
        </section>
                {promo}
              </>
            )}
            {meTab === 1 && (
              <>
                {scores.length > 0 && (
          <section className="panel">
            <b>{t("trend")}</b>
            <svg viewBox="0 0 300 75" width="100%">
              <polyline
                stroke="#247260"
                fill="none"
                strokeWidth="2.5"
                points={scores
                  .map((x, i) =>
                    [
                      (i * 300) / Math.max(1, scores.length - 1),
                      70 - ((x - low) / (high - low)) * 65,
                    ].join(","),
                  )
                  .join(" ")}
              />
            </svg>
            <b>{t("stats")}</b>
            {Object.entries(p.stats).map(([k, [a, b]]) => (
              <div key={k} className="line stat">
                {t(k)}
                <small>
                  {a}/{b} · {Math.round((100 * a) / b)}%
                </small>
              </div>
            ))}
          </section>
        )}
                <button className="panel row" onClick={openBook}>
          <BookOpen />
          {t("notebook")}
          <span className="grow" />
          <ChevronRight size={16} />
        </button>
                {history.length > 0 && (
          <section className="panel">
            <b>{t("record")}</b>
            {history.map((m) => (
              <button
                className="row small"
                key={m.id}
                onClick={() => {
                  nav("result");
                  setPast(m);
                }}
              >
                <small>{new Date(m.at).toLocaleDateString(codes[lang])}</small>
                <span className="grow">
                  {m.mode === "ai"
                    ? bots[m.bot].name
                    : t(
                        m.mode === "exam"
                          ? "promote"
                          : m.mode === "place"
                            ? "test"
                            : "practice",
                      )}
                </span>
                {m.correct}{" "}
                {m.mode === "ai" ? ": " + m.ai : "/ " + m.items.length}
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        )}
              </>
            )}
            {meTab === 2 && (<><section className="panel">
          <b>
            <Award size={18} /> {t("ach")} · {p.badges.length}
          </b>
          <small className="explain">{t("achHint")}</small>
          <div className="medals">
            {bad.filter((k) => p.badges.includes(k)).length ? (
              bad
                .filter((k) => p.badges.includes(k))
                .map((k) => (
                  <div
                    className={"medal" + (k.startsWith("rank ") ? " rank" : "")}
                    key={k}
                  >
                    <span className="medalIcon">
                      <Award size={22} />
                    </span>
                    <span className="medalName">
                      {k.startsWith("rank ")
                        ? k.slice(5)
                        : k.includes(" ")
                          ? t(k.split(" ")[0]) + " " + k.split(" ")[1]
                          : t(k)}
                    </span>
                  </div>
                ))
            ) : (
              <p className="emptyHonor">{t("noHonor")}</p>
            )}
          </div>
          <details className="guideBox">
            <summary>{t("honorGuide")}</summary>
            <ul className="honorList">
              {[
                ["debut", "condDebut"],
                ["review", "condReview"],
                ["victory", "condVictory"],
                ["collector", "condCollector"],
                ["perfect", "condPerfect"],
                ["friends", "condFriends"],
                ["graduate", "condGraduate"],
                ["grove", "condGrove"],
              ].map(([name, cond]) => (
                <li key={name}>
                  <b>{t(name)}</b>：{t(cond)}
                  {p.badges.includes(name) ? " ✓" : ""}
                </li>
              ))}
              {honors.map((n) => (
                <li key={n}>
                  <b>
                    {t("honor" + n)} · {label(n)}
                  </b>
                  ：{t("condHonor")}
                  {p.badges.includes("rank " + label(n)) ? " ✓" : ""}
                </li>
              ))}
              <li>
                <b>{t("rankBadge")}</b>：{t("condRank")}（
                {ranks
                  .slice(1)
                  .map((_, i) => label(i + 1))
                  .join(" / ")}
                ）
              </li>
              <li>
                <b>{t("milestoneBadge")}</b>：
                {Object.entries(milestones)
                  .map(([k, tiers]) => t(k) + " " + tiers.join("/"))
                  .join(" · ")}
              </li>
            </ul>
          </details>
        </section></>)}
            {meTab === 3 && (<><section className="panel">
          <b>
            <ShoppingBag size={18} /> {t("shop")}
          </b>
          <div className="shopHintBox">
            <small>{t("shopHint")}</small>
            <span className="shopBalance">
              {t("hGold")} <b>{p.gold}</b> <Coins size={15} />
            </span>
          </div>
          <div className={"gearList" + (shopOpen ? "" : " horizontal")}>
            {gearInfo.map((g, i) => ({ ...g, i })).filter((g) => shopOpen || p.owned.includes(g.i)).map(({ kind, key, i }) => {
                const price = goods[i], owned = p.owned.includes(i), equipped = p.equipped.includes(i);
                return (
                  <button
                    key={i}
                    className={"gearCard" + (owned ? " owned" : "") + (equipped ? " equipped" : "")}
                    disabled={equipped || (!owned && price > p.gold) || busy}
                    onClick={() => request("buy", { i })}
                  >
                    <span className="gearArt">
                      {kind === "frame" ? (
                        <span className="gearPreview frameBox">
                          <Avatar i={p.avatar} portrait={p.portrait} honor={0} frame={"frame-" + key} />
                        </span>
                      ) : kind === "stone" ? (
                        <span className={"gearPreview board-default stone-" + key}>
                          <i className="stoneB" />
                          <i className="stoneW" />
                        </span>
                      ) : (
                        <span className={"gearPreview board-" + key + " stone-default"}>
                          <i className="stoneB" />
                          <i className="stoneW" />
                        </span>
                      )}
                    </span>
                    <span className="gearName">{gearT(key)}</span>
                    <span className="gearKind">
                      {t(kind === "frame" ? "framesGroup" : kind === "stone" ? "stonesGroup" : "boardsGroup")}
                    </span>
                    <span className="gearPrice">
                      {equipped ? t("owned") : owned ? t("equip") : <>{price} <Coins size={15} /></>}
                    </span>
                  </button>
                );
              })}
          </div>
          {!shopOpen && !p.owned.length && (
            <small className="explain">{t("noOwnedGear")}</small>
          )}
          <button
            className="outline wide shopToggle"
            disabled={busy}
            onClick={() => setShopOpen(!shopOpen)}
          >
            {t(shopOpen ? "hideGear" : "showGear")}
          </button>
        </section></>)}
          </div>
        </div>
      </>
    );
  }

  function game(a: Current) {
    const time = Math.max(0, Math.ceil((a.end - now) / 1000));
    const lc =
      local &&
      pack &&
      local.match === a.id &&
      pack.match === a.id &&
      a.mode !== "place" &&
      pack.puzzles.length >= a.count
        ? local
        : undefined;
    const dIndex = lc ? Math.min(lc.done.length, a.count - 1) : a.index;
    const dPz = lc ? pack!.puzzles[dIndex] : undefined;
    const dCorrect = lc ? lc.done.filter((d) => d.ok).length : a.correct;
    const dLine = lc
      ? lc.done.length < a.count
        ? lc.line
        : lc.done.at(-1)?.line ?? []
      : a.line;
    const dBoard = lc && dPz ? dPz.board : a.board;
    const dCat = lc && dPz ? dPz.cat : a.cat;
    const dR = lc && dPz ? dPz.r : a.r;
    const dScored =
      lc && dPz ? !!dPz.fresh && ["ai", "place"].includes(a.mode) : a.scored;
    const dPrev = lc ? lc.done.at(-1)?.ok : a.previous;
    const dVar = lc ? lc.done.at(-1)?.variation : a.variation;
    const waiting = !!lc && lc.done.length >= a.count;
    return (
      <>
        {top(
          a.mode === "ai"
            ? t("quick")
            : t(
                a.mode === "place"
                  ? "test"
                  : a.mode === "exam"
                    ? "promote"
                    : "practice",
              ),
          () => O("quit"),
        )}
        <section className="panel dark score">
          <div className="line">
            <div>
              {t("my")}
              <h2>{dCorrect}</h2>
            </div>
            <div className={"clock " + (time <= 10 ? "urgent" : "")}>
              <Timer size={20} />
              {String(Math.floor(time / 60)).padStart(2, "0")}:
              {String(time % 60).padStart(2, "0")}
            </div>
            <div>
              {a.mode === "ai" ? bots[a.bot].name + " · AI" : label(dR)}
              <h2>
                {a.mode === "ai"
                  ? a.plan.filter((n) => n <= now - a.start).length
                  : dIndex + 1 + "/" + a.count}
              </h2>
            </div>
          </div>
          {lc ? (
            <div className="pips" aria-hidden="true">
              {Array.from({ length: a.count }, (_, i) => {
                const d = lc.done[i];
                return (
                  <i
                    key={i}
                    className={
                      d
                        ? d.ok
                          ? "ok"
                          : "bad"
                        : i === lc.done.length
                          ? "now"
                          : ""
                    }
                  />
                );
              })}
            </div>
          ) : (
            <Bar n={a.index} max={a.count} />
          )}
          {a.goal > 0 && (
            <small>
              {t("required")} · {a.goal}/{a.count}
            </small>
          )}
        </section>
        <div className="line gameInfo">
          <b>
            ● {t("black")}　{label(dR)}
          </b>
          <span>
            {t(dCat)}　{dIndex + 1} / {a.count}
          </span>
        </div>
        <div className="boardStage">
          <Goban
            b={dBoard}
            line={dLine}
            gear={p.equipped}
            move={
              waiting
                ? undefined
                : !busy &&
                    !modal &&
                    time &&
                    (lc || !localStorage.getItem(queueKey))
                  ? (coord) =>
                      lc ? localMove(coord) : request("move", { coord })
                  : undefined
            }
          />
        </div>
        <div className="line gameActions">
          <small>{t(dScored ? "rated" : "unrated")}</small>
          {(lc ? lc.done.length : a.index) > 0 && (
            <b className={dPrev ? "" : "red"}>
              {dPrev ? "✓ " : "× "}
              {t(dPrev ? "solved" : dVar ? "var" : "miss")}
            </b>
          )}
          <button
            className="outline"
            disabled={busy || waiting}
            onClick={() => (lc ? localPass() : request("pass"))}
          >
            {t("pass")} <ChevronRight size={16} />
          </button>
        </div>
      </>
    );
  }
  function result() {
    if (!res) return home();
    const competitive = res.mode === "ai";
    const headline = !res.valid
      ? t(
          competitive
            ? "invalid"
            : res.mode === "place"
              ? "placeIncomplete"
              : "late",
        )
      : competitive
        ? t(res.win ? "won" : res.correct === res.ai ? "draw" : "lost")
        : res.mode === "exam"
          ? t(res.win ? "won" : "lost")
          : res.mode === "place"
            ? label(rankIndex(res.before + res.delta)) + " · " + t("temp")
            : t("practice");
    const tone = res.valid
      ? res.win
        ? "win"
        : competitive && res.correct === res.ai
          ? "draw"
          : res.mode === "practice"
            ? "draw"
            : "lose"
      : "lose";
    return (
      <>
        {top(t("result"), () => nav("arena"))}
        <section className={"panel dark final " + tone}>
          {tone !== "lose" && (
            <span className="confetti" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          )}
          <div className="finalMedal">
            <Trophy size={40} />
          </div>
          <h2>{headline}</h2>
          <h1>
            {res.correct} {competitive ? " : " : " / "}
            {competitive ? res.ai : res.items.length}
          </h1>
          {competitive && (
            <p>
              {bots[res.bot].name} · AI　
              <Stars n={p.stars[res.bot]} />
            </p>
          )}
          <div className="payout">
            +{res.xp} XP　 +{res.gold} <Coins size={15} />
            　+{res.star} ★
          </div>
          <small>
            {t("skill")} {Math.round(p.skill.rating)} (
            {res.delta > 0 ? "+" : ""}
            {res.delta})
          </small>
          {!!res.bonus?.percent&&<small>{t("includedBonus")} +{res.bonus.percent}% · +{res.bonus.xp} XP　+{res.bonus.gold} <Coins size={14}/></small>}
          {!!res.unlocked&&<p>{t("honorSet")} · {t("honor"+res.unlocked)}</p>}
          {res.newBadges.map((k) => (
            <span key={k} className="badge">
              {k.startsWith("rank ")
                ? k.slice(5)
                : k.includes(" ")
                  ? t(k.split(" ")[0]) + " " + k.split(" ")[1]
                  : t(k)}
            </span>
          ))}
        </section>
        {res.items.length > 0 && (
          <section className="panel">
            <b>{t("replay")}</b>
            {res.items.map((a, i) => (
              <button
                key={i}
                className="row small"
                onClick={() => request("replay", { i, match: res.id })}
              >
                <b className={a.ok ? "" : "red"}>{a.ok ? "✓" : "×"}</b> {i + 1}{" "}
                · {label(a.r)} <span className="grow">{t(a.cat)}</span>
                <small>
                  {t(a.variation ? "var" : a.scored ? "rated" : "unrated")}
                </small>
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        )}
        {competitive && (
          <button className="primary" onClick={() => start("ai", res.bot)}>
            {t("again")} <RotateCcw size={17} />
          </button>
        )}
        <button className="outline wide" onClick={() => nav("arena")}>
          {t("back")}
        </button>
      </>
    );
  }
  function replay(r: Replay) {
    const moves = mine ? r.played : r.line;
    return (
      <>
        {top(t("replay") + " · " + (r.i + 1), () => R(undefined))}
        <div className="line">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              className={mine === a ? "primary" : "outline"}
              onClick={() => {
                M(a);
                F(0);
              }}
            >
              {t(a ? "mine" : "solution")}
            </button>
          ))}
        </div>
        <div className="boardStage">
          <Goban b={r.board} line={moves.slice(0, step)} gear={p.equipped} />
        </div>
        <div className="line">
          <button
            className="outline"
            disabled={!step}
            onClick={() => F(step - 1)}
          >
            <ChevronLeft />
          </button>
          {step} / {moves.length}
          <button
            className="outline"
            disabled={step === moves.length || busy}
            onClick={() => {
              F(step + 1);
              if (!mine && step + 1 === moves.length)
                request("review", { i: r.i, match: res?.id });
            }}
          >
            <ChevronRight />
          </button>
        </div>
        {p.review && (
          <p>
            <Check size={16} /> {t("look")} · {t("done")}
          </p>
        )}
        <button className="outline wide" onClick={() => R(undefined)}>
          {t("result")}
        </button>
      </>
    );
  }
  const normal = !g && !rep && page !== "result";
  return (
    <main className={"page-" + (g ? "game" : rep ? "replay" : page)}>
      <FxLayer />
      {normal && (
        <header className="line">
          <button className="identity" onClick={() => nav("me")}>
            <div className="seal">
              <Avatar i={p.avatar} portrait={p.portrait} honor={worn} frame={frameClass}/>
            </div>
            <div className="identityInfo">
              <div className="userName">
                <b>{p.nickname}</b>
                <small>
                  Lv.{lv.n} · {label(idx)}
                </small>
              </div>
              <Metrics
                weekly={p.weekly}
                skill={p.rated ? Math.round(p.skill.rating) : 0}
                stars={total}
                gold={p.gold}
                t={t}
              />
              <Bar n={lv.x} max={lv.max || 1} />
            </div>
          </button>
          {page === "arena" && <div className="arenaResources">
            <button onClick={() => nav("me")} aria-label={t("hGold")}><Coins /><b>{p.gold.toLocaleString()}</b><span>+</span></button>
            <button onClick={() => nav("rank")} aria-label={t("stars")}><Star /><b>{total}</b><span>+</span></button>
            <button onClick={() => nav("quests")} aria-label={t("daily")}><Flame /><b>{activity}<small>/100</small></b><span>+</span></button>
          </div>}
          <div className="controls">
            <SoundButton />
            {page === "arena" && <div className="arenaTools">
              <button onClick={() => nav("quests")}><Award /><span>{t("quests")}</span></button>
              <button onClick={() => O("help")}><HelpCircle /><span>{t("guide")}</span></button>
            </div>}
            <label className="language">
              <Globe size={18} />
              {["简", "繁", "EN", "日", "한"][lang]}
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => L(+e.target.value)}
              >
                {langs.map((x, i) => (
                  <option value={i} key={i}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>
      )}
      {warning}
      {notice && (g || page === "result") && (
        <div className="rewardToast" key={notice.id} role="status">
          {notice.text}
        </div>
      )}
      {g ? (
        game(g)
      ) : rep ? (
        replay(rep)
      ) : page === "result" ? (
        result()
      ) : page === "arena" ? (
        home()
      ) : page === "me" ? (
        profile()
      ) : page === "quests" ? (
        quest()
      ) : page === "rank" ? (
        <>
          <div className="line">
            {title("rank")}
            <button className="outline" onClick={() => O("help")}>
              {t("guide")}
            </button>
          </div>
          <div className="boardTabs">
            {["weeklyRank", "skillRank", "starRank"].map((k, i) => (
              <button
                key={k}
                className={tab === i ? "picked" : "outline"}
                onClick={() => setTab(i)}
              >
                {t(k)}
              </button>
            ))}
          </div>
          <div className="rankGrid">
          <section className="panel rankInfo">
            <p>{t(["weekInfo", "skillInfo", "starInfo"][tab])}</p>
            <small>{t("simNote")}</small>
            <div className="line personal">
              <b>
                {t("my")} ·{" "}
                {rows.find((x) => x.self && x.tab === tab)?.pos ?? "—"}
              </b>
              <strong>
                {
                  [
                    p.weekly,
                    p.rated ? Math.round(p.skill.rating) : "—",
                    total + " ★",
                  ][tab]
                }
              </strong>
            </div>
          </section>
          <section className="panel rankList">
            {rows
              .filter((x) => x.tab === tab)
              .map((x, i) => (
                <div
                  className={"record line" + (x.self ? " personal" : "")}
                  key={i}
                >
                  <b>#{x.pos}</b>
                  <Avatar i={x.avatar} portrait={x.portrait} honor={x.honor}/>
                  <span>
                    {x.name}{" "}{!!x.honor&&<small className="honorTitle">{t("honor"+x.honor)}</small>}
                    {x.ai ? (
                      <small className="sim">AI</small>
                    ) : x.self ? (
                      t("my")
                    ) : (
                      ""
                    )}
                    <Metrics {...x} t={t} />
                  </span>
                  <strong>
                    {x.score}
                    {tab === 2
                      ? " ★"
                      : tab === 1
                        ? " · " + label(rankIndex(x.score))
                        : ""}
                  </strong>
                </div>
              ))}
          </section>
          </div>
        </>
      ) : (
        list(false)
      )}
      {normal && (
        <nav>
          {pages.map((key, i) => {
            const Icon = icons[i];
            return (
              <button
                key={key}
                className={page === key ? "active" : ""}
                onClick={() => nav(key)}
              >
                <Icon size={22} />
                {t(key)}
                {key === "quests" && (!p.review || p.daily < 2) && (
                  <i className="navDot" />
                )}
              </button>
            );
          })}
        </nav>
      )}
      {modal && (
        <div className="shade">
          <section className="panel sheet">
            <div className="line">
              <h2>
                {t(
                  modal === "avatar"
                    ? "avatar"
                    : modal === "rename"
                      ? "rename"
                      : modal === "help"
                        ? "guide"
                        : modal === "place"
                          ? "test"
                          : modal === "exam"
                            ? "promote"
                            : modal === "quit"
                              ? "late"
                              : "help",
                )}
              </h2>
              <button className="round" onClick={() => O("")}>
                <X />
              </button>
            </div>
            {modal === "avatar" ? (
              <>
                <Portrait
                  busy={busy}
                  t={t}
                  save={(pixels) => request("avatar", { pixels })}
                />
                <div className="avatarGrid">
                  {Array.from({ length: avatarCount }, (_, i) => (
                    <button
                      key={i}
                      disabled={busy}
                      aria-label={t("avatar") + " " + (i + 1)}
                      aria-pressed={!p.portrait && p.avatar === i}
                      onClick={() => request("avatar", { avatar: i })}
                    >
                      <Avatar i={i} />
                    </button>
                  ))}
                </div>
              <b>{t("honorSet")}</b>
              {[0,...honors].map(n=><button className="line honorOption" disabled={busy||!!n&&n>confirmed(p)} aria-pressed={n===worn} key={n} onClick={()=>request("avatar",{honor:n})}>
              <Avatar i={p.avatar} portrait={p.portrait} honor={n} frame={n===0?frameClass:""}/><span>{t("honor"+n)}</span>
              {n>0&&label(n)}{n===worn?<Check size={17}/>:n>confirmed(p)&&n>0?<Lock size={17}/>:null}
              </button>)}
              </>
            ) : modal === "rename" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  request("rename", { name });
                }}
              >
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-label={t("rename")}
                />
                <p>{t("badName")}</p>
                <button disabled={busy} className="primary">
                  {t("saveName")}
                </button>
              </form>
            ) : modal === "exam" ? (
              <>
                <h2>
                  {label(p.cert)} → {label(p.cert + 1)}
                </h2>
                <p>
                  {t("required")} · {exam(p.cert + 1)[1]}/{exam(p.cert + 1)[0]}
                </p>
                <p>{t("testInfo")}</p>{rewardPreview(p.cert+1)}
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => start("exam")}
                >
                  {t("go")}
                </button>
              </>
            ) : modal === "place" ? (
              <>
                <p>{t("adaptive")}</p>
                {!p.rated && (
                  <>
                    <p>{t("choose")}</p>
                    <div className="line">
                      {[0, 5, 10, 15].map((n) => (
                        <button
                          key={n}
                          className={startRank === n ? "picked" : "outline"}
                          onClick={() => A(n)}
                        >
                          {label(n)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <p>{t("testRule")}</p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => start("place")}
                >
                  <Play size={16} />
                  {t("go")}
                </button>
              </>
            ) : modal === "quit" ? (
              <>
                <p>{t("leave")}</p>
                <button
                  className="primary"
                  onClick={() =>
                    request(
                      "quit",
                      local && s?.current && local.match === s.current.id
                        ? { lines: local.done.map((d) => d.line) }
                        : {},
                    )
                  }
                >
                  {t("back")}
                </button>
              </>
            ) : (
              <>
                <p>{t("rules")}</p>
                {!g && (
                  <button className="primary" onClick={() => showLesson(true)}>
                    {t("tutorial")}
                  </button>
                )}
                <div className="guideCards">
                  {[
                    {
                      title: "hWeekly",
                      Icon: Flame,
                      value: p.weekly + " / 700",
                      lines: ["weekMeaning", "weekEarn", "weekRules"],
                    },
                    {
                      title: "hSkill",
                      Icon: Target,
                      value: p.rated
                        ? Math.round(p.skill.rating) + " · " + label(idx)
                        : "—",
                      lines: ["skillMeaning", "skillEarn", "skillRules"],
                    },
                    {
                      title: "hStars",
                      Icon: Star,
                      value: total + " / 180",
                      lines: ["starsMeaning", "starRule", "starsRules"],
                    },
                    {
                      title: "hLevel",
                      Icon: Mountain,
                      value: "Lv." + lv.n,
                      lines: ["levelMeaning", "levelEarn", "levelRules"],
                    },
                    {
                      title: "hRank",
                      Icon: Award,
                      value:
                        p.cert < 0
                          ? "—"
                          : label(p.cert) +
                            (p.rated < 30 ? " · " + t("temp") : ""),
                      lines: ["rankMeaning", "rankEarn", "rankRules"],
                    },
                    {
                      title: "hGold",
                      Icon: Coins,
                      value: p.gold + " " + t("coinsUnit"),
                      lines: ["goldMeaning", "goldEarn", "goldRules"],
                    },
                  ].map(({ title, Icon, value, lines }) => (
                    <section key={title}>
                      <h3>
                        <Icon size={18} />
                        {t(title)}
                        <strong>{value}</strong>
                      </h3>
                      {lines.map((k, i) => (
                        <p key={k}>
                          <b>
                            {t(
                              i === 0
                                ? "hMeaning"
                                : i === 2
                                  ? "hRules"
                                  : title === "hRank"
                                    ? "hUp"
                                    : "hEarn",
                            )}
                          </b>
                          {t(k)}
                        </p>
                      ))}
                      {title === "hRank" && (
                        <p className="personal">{t("examExample")}</p>
                      )}
                      {title === "hRank" && (
                        <details>
                          <summary>{t("hTable")}</summary>
                          <table>
                            <tbody>
                              {ranks.map((r, i) => {
                                const [count, goal] = exam(i);
                                return (
                                  <tr
                                    key={i}
                                    className={p.cert === i ? "personal" : ""}
                                  >
                                    <th>{label(i)}</th>
                                    <td>{r.rating}</td>
                                    <td>{i ? goal + " / " + count : "—"}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </details>
                      )}
                    </section>
                  ))}
                </div>

                <p>{t("bonusRule")}</p>
                <details><summary>{t("promotionPrize")} · {t("boost")}</summary>
                {ranks.slice(1).map((_,i)=>{const n=i+1,reward=promotionReward(n);return <p key={n}><b>{label(n)} · +{rankBonus(n)}%</b>　{reward.xp} XP　{reward.gold} <Coins size={14}/> {honors.includes(n)&&t("honor"+n)}</p>})}</details>
                <p>{t("extraRewards")}</p>
                <p>{t("syncInfo")}</p>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<><App /><SoundSettings /></>);
