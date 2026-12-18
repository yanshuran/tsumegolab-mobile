import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Flame,
  Leaf,
  Sparkles,
  Settings2,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Zap,
  Move,
  Minus,
  Plus,
  X,
  Trophy,
} from "lucide-react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import {
  capture,
  clearStones,
  makeCaptureBoard,
  makeBlastBoard,
  makeCleanBoard,
  sweep,
  targets,
  cleanSizes,
  type RelaxBoard,
  type RelaxMode,
} from "../shared/relax";
import { RelaxAudio } from "./relaxAudio";
import { arenaAudio } from "./audio";
import { SoundButton } from "./SoundSettings";
import "./relax.css";

type Settings = {
  sound: boolean;
  blastSound: boolean;
  effects: number;
  ambience: number;
  vibration: number;
  intensity: number;
  material: string;
  environment: string;
};
type RecordData = {
  total: number;
  best: number;
  combo: number;
  storms: number;
  unlocked: number;
};
const defaults: Settings = {
  sound: false,
  blastSound: true,
  effects: 0.65,
  ambience: 0.25,
  vibration: 0.4,
  intensity: 1,
  material: "ceramic",
  environment: "rain",
};
const materials = [
  { id: "ceramic", name: "陶瓷", color: "#fff4de" },
  { id: "ice", name: "冰晶", color: "#7de9ff" },
  { id: "jade", name: "翡翠", color: "#6ee2ae" },
  { id: "gold", name: "黄金", color: "#ffcd58" },
  { id: "jelly", name: "软糖", color: "#e8a1ff" },
  { id: "lava", name: "熔岩", color: "#ff8253" },
];
const themes = ["竹林听雨", "山间流水", "星海漫游", "海浪沙滩", "雪夜微光"];
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};
function read<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) || "{}") };
  } catch {
    return fallback;
  }
}

export function Relax({ close }: { close: () => void }) {
  const key = "arenaRelax:v1:" + (localStorage.arenaKey || "guest");
  const [settings, setSettings] = useState(() =>
    read<Settings>(key + ":settings", defaults),
  );
  const [record, setRecord] = useState(() =>
    read<RecordData>(key, {
      total: 0,
      best: 0,
      combo: 0,
      storms: 0,
      unlocked: 0,
    }),
  );
  const [mode, setMode] = useState<RelaxMode | null>(null),
    [timed, setTimed] = useState(false);
  const [board, setBoard] = useState<RelaxBoard>(() => makeCaptureBoard());
  const boardRef = useRef(board),
    modeRef = useRef(mode),
    settingsRef = useRef(settings);
  modeRef.current = mode;
  settingsRef.current = settings;
  const [score, setScore] = useState(0),
    [combo, setCombo] = useState(0),
    [energy, setEnergy] = useState(0),
    [taken, setTaken] = useState(0);
  const comboRef = useRef(0),
    energyRef = useRef(0),
    scoreRef = useRef(0),
    lastHit = useRef(0);
  const [remaining, setRemaining] = useState(60),
    [paused, setPaused] = useState(false),
    [finished, setFinished] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false),
    [stage, setStage] = useState(0),
    [depth, setDepth] = useState(0),
    [infinite, setInfinite] = useState(false);
  const [soundPanelOpen, setSoundPanelOpen] = useState(false);
  const previousWindow = useRef(false);
  const [cleared, setCleared] = useState(false),
    [initial, setInitial] = useState(1),
    [zoom, setZoom] = useState(1),
    [panMode, setPanMode] = useState(false);
  const [message, setMessage] = useState(""),
    [storageError, setStorageError] = useState(false);
  const [diving, setDiving] = useState(false);
  const [cat, setCat] = useState({ mood: "idle", serial: 0, count: 0 });
  const activeSound = mode === "blast" ? settings.blastSound : settings.sound;
  const keyboardPoint = useRef(0);
  const audio = useRef<RelaxAudio | null>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    particles = useRef<Particle[]>([]);
  const view = useRef({ zoom: 1, x: 0, y: 0 }),
    geometry = useRef({ step: 1, ox: 0, oy: 0, width: 1, height: 1 });
  const pointers = useRef(new Map<number, { x: number; y: number }>()),
    gesture = useRef({
      x: 0,
      y: 0,
      time: 0,
      point: -1,
      moved: false,
      pinch: 0,
      zoom: 1,
    });
  const blocked = useRef(false),
    pendingBoard = useRef(false),
    timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  blocked.current =
    paused || finished || settingsOpen || soundPanelOpen || cleared;
  const reduced = useRef(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const deadline = useRef(0),
    left = useRef(60000),
    clockStopped = useRef(true);
  function later(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }
  function cancelTimers() {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    pendingBoard.current = false;
  }
  function commit(b: RelaxBoard) {
    boardRef.current = b;
    setBoard(b);
  }
  function resetView(z = 1) {
    view.current = { zoom: z, x: 0, y: 0 };
    setZoom(z);
  }
  function changeZoom(z: number) {
    const value = Math.max(1, Math.min(8, z));
    view.current.zoom = value;
    setZoom(value);
  }
  useEffect(() => {
    audio.current = new RelaxAudio();
    return () => {
      cancelTimers();
      audio.current?.close();
      arenaAudio.overlay("relax-window", false);
    };
  }, []);
  useEffect(() => {
    const change = (e: Event) =>
      setSoundPanelOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener("arena:sound-panel", change);
    return () => window.removeEventListener("arena:sound-panel", change);
  }, []);
  useEffect(() => {
    arenaAudio.setScene(mode || "lobby");
  }, [mode]);
  useEffect(() => {
    const opened = settingsOpen || paused;
    if (previousWindow.current !== opened)
      arenaAudio.play(opened ? "open" : "close");
    previousWindow.current = opened;
    arenaAudio.overlay("relax-window", opened || finished || cleared);
  }, [settingsOpen, paused, finished, cleared]);
  useEffect(() => {
    if (finished || cleared) arenaAudio.play("complete");
  }, [finished, cleared]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(record));
      localStorage.setItem(key + ":settings", JSON.stringify(settings));
    } catch {
      setStorageError(true);
    }
  }, [record, settings, key]);
  useEffect(() => {
    const silent =
      !mode ||
      paused ||
      finished ||
      settingsOpen ||
      soundPanelOpen ||
      !activeSound;
    audio.current?.environment(
      settings.environment,
      silent ? 0 : settings.ambience,
    );
  }, [
    mode,
    paused,
    finished,
    settingsOpen,
    soundPanelOpen,
    settings.sound,
    activeSound,
    settings.environment,
    settings.ambience,
  ]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        setPaused(true);
        audio.current?.suspend();
        pointers.current.clear();
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  useEffect(() => {
    if (!mode || !timed || finished) return;
    if (paused || settingsOpen || soundPanelOpen) {
      if (!clockStopped.current)
        left.current = Math.max(0, deadline.current - performance.now());
      clockStopped.current = true;
      return;
    }
    deadline.current = performance.now() + left.current;
    clockStopped.current = false;
    const tick = setInterval(() => {
      left.current = Math.max(0, deadline.current - performance.now());
      setRemaining(Math.ceil(left.current / 1000));
      if (!left.current) {
        blocked.current = true;
        setFinished(true);
        cancelTimers();
      }
    }, 100);
    return () => clearInterval(tick);
  }, [mode, timed, paused, finished, settingsOpen, soundPanelOpen]);
  async function enableAudio() {
    if (
      modeRef.current === "blast"
        ? settingsRef.current.blastSound
        : settingsRef.current.sound
    ) {
      try {
        await audio.current?.unlock();
        audio.current?.environment(
          settingsRef.current.environment,
          settingsRef.current.ambience,
        );
      } catch {
        setMessage("声音暂不可用，可继续游玩");
      }
    }
  }
  function start(m: RelaxMode, speed = false, level = 0, dragon = false) {
    arenaAudio.play("start");
    cancelTimers();
    particles.current = [];
    pointers.current.clear();
    const b =
      m === "clean"
        ? makeCleanBoard(level)
        : m === "blast"
          ? makeBlastBoard(Math.random, dragon)
          : makeCaptureBoard();
    commit(b);
    setMode(m);
    modeRef.current = m;
    setTimed(speed);
    setStage(level);
    setDepth(0);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setEnergy(0);
    energyRef.current = 0;
    setTaken(0);
    setRemaining(60);
    left.current = 60000;
    clockStopped.current = true;
    lastHit.current = 0;
    setPaused(false);
    setFinished(false);
    setCleared(false);
    setDiving(false);
    setInitial(b.cells.filter(Boolean).length);
    setMessage("");
    setCat({ mood: "idle", serial: 0, count: 0 });
    keyboardPoint.current = 0;
    resetView(m === "clean" ? Math.max(1, b.size / 19) : 1);
    setPanMode(false);
    void enableAudio();
  }
  function exitGame() {
    cancelTimers();
    setMode(null);
    modeRef.current = null;
    setPaused(false);
    setFinished(false);
    pointers.current.clear();
  }
  function feedback(indices: number[], boost: boolean) {
    const s = settingsRef.current,
      b = boardRef.current;
    if (modeRef.current === "blast" && s.blastSound)
      void audio.current?.blast(s.material, indices.length, s.effects, boost);
    else if (modeRef.current !== "blast" && s.sound)
      audio.current?.impact(s.material, boost ? 18 : indices.length, s.effects);
    if (s.vibration && Capacitor.isNativePlatform())
      void Haptics.impact({
        style:
          s.vibration < 0.34
            ? ImpactStyle.Light
            : s.vibration < 0.7
              ? ImpactStyle.Medium
              : ImpactStyle.Heavy,
      }).catch(() => {});
    if (reduced.current) return;
    const color =
      materials.find((m) => m.id === s.material)?.color || "#fff3b0";
    const sample = indices
      .filter((_, i) => i % Math.max(1, Math.floor(indices.length / 24)) === 0)
      .slice(0, 32);
    for (const i of sample)
      for (let n = 0; n < (s.intensity + 1) * 3; n++) {
        const angle = Math.random() * Math.PI * 2,
          speed =
            (boost ? 6 : modeRef.current === "blast" ? 5 : 3) *
            (0.3 + Math.random());
        particles.current.push({
          x: i % b.size,
          y: Math.floor(i / b.size),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.5 + Math.random() * 0.4,
          color,
          size:
            0.035 + Math.random() * (modeRef.current === "blast" ? 0.16 : 0.07),
        });
      }
    particles.current = particles.current.slice(-400);
  }
  function award(indices: number[], boost = false) {
    if (!indices.length) return;
    feedback(indices, boost);
    const now = performance.now();
    comboRef.current = now - lastHit.current < 3500 ? comboRef.current + 1 : 1;
    lastHit.current = now;
    setCombo(comboRef.current);
    if (modeRef.current === "blast") {
      const serial = now;
      setCat({
        mood:
          indices.length >= 25 || boost
            ? "wow"
            : comboRef.current >= 3
              ? "proud"
              : "cheer",
        serial,
        count: indices.length,
      });
      later(
        () => setCat((v) => (v.serial === serial ? { ...v, mood: "idle" } : v)),
        1400,
      );
    }
    setTaken((v) => v + indices.length);
    const gain = indices.length * 10 * Math.min(10, comboRef.current);
    scoreRef.current += gain;
    setScore(scoreRef.current);
    energyRef.current = Math.min(50, energyRef.current + indices.length);
    setEnergy(energyRef.current);
    setRecord((v) => ({
      ...v,
      total: v.total + indices.length,
      best:
        modeRef.current === "zen" ? v.best : Math.max(v.best, scoreRef.current),
      combo: Math.max(v.combo, comboRef.current),
    }));
    if (modeRef.current !== "zen")
      setMessage(
        boost
          ? `蓄力爆破 · 清除 ${indices.length} 子`
          : `连提 ×${comboRef.current} · +${indices.length}`,
      );
  }
  function hit(point: number, charge = false) {
    if (blocked.current || pendingBoard.current || point < 0) return;
    const b = boardRef.current,
      m = modeRef.current;
    let removed =
      m === "clean" ? sweep(b, point, charge ? 3 : 1) : capture(b, point);
    if (charge && m !== "clean" && removed.length) {
      const nearby = targets(b).filter(
        (g) =>
          Math.hypot(
            (g.point % b.size) - (point % b.size),
            Math.floor(g.point / b.size) - Math.floor(point / b.size),
          ) < 9,
      );
      removed = [...new Set(nearby.flatMap((g) => g.stones))];
    }
    if (!removed.length) return;
    award(removed, charge);
    const next = clearStones(b, removed);
    commit(next);
    if (m === "clean" && !next.cells.some(Boolean)) {
      setCleared(true);
      setRecord((v) => ({
        ...v,
        unlocked: Math.max(v.unlocked, Math.min(5, stage + 1)),
      }));
      setMessage("完美清空 · 每一颗都收好了");
    } else if (m !== "clean" && !next.cells.includes(2)) {
      pendingBoard.current = true;
      later(
        () => {
          commit(m === "blast" ? makeBlastBoard() : makeCaptureBoard());
          if (m === "blast") {
            resetView();
            particles.current = [];
          }
          pendingBoard.current = false;
        },
        m === "zen" ? 750 : 800,
      );
    }
  }
  function storm() {
    if (blocked.current || pendingBoard.current || energyRef.current < 50)
      return;
    const indices = boardRef.current.cells.flatMap((v, i) => (v ? [i] : []));
    award(indices, true);
    energyRef.current = 0;
    setEnergy(0);
    setMessage(`太极风暴 · 清除 ${indices.length} 子`);
    if (settingsRef.current.blastSound) arenaAudio.play("storm");
    setRecord((v) => ({ ...v, storms: v.storms + 1 }));
    commit(clearStones(boardRef.current, indices));
    pendingBoard.current = true;
    later(() => {
      commit(makeBlastBoard());
      resetView();
      particles.current = [];
      pendingBoard.current = false;
    }, 850);
  }
  function nextClean() {
    if (diving) return;
    const enter = () => {
      const next = Math.min(5, stage + 1),
        b = makeCleanBoard(next);
      setStage(next);
      setDepth((v) => v + 1);
      setCleared(false);
      setDiving(false);
      setMessage(infinite ? "深入下一重世界" : "新的棋盘，慢慢清理");
      setInitial(b.cells.filter(Boolean).length);
      commit(b);
      resetView(Math.max(1, b.size / 19));
      if (infinite)
        setSettings((v) => ({
          ...v,
          environment: ["rain", "water", "wind", "sea", "wind"][
            (depth + 1) % 5
          ],
        }));
    };
    if (infinite && !reduced.current) {
      setDiving(true);
      later(enter, 450);
    } else enter();
  }
  function pointAt(x: number, y: number) {
    const g = geometry.current,
      size = boardRef.current.size;
    const col = Math.round((x - g.ox) / g.step),
      row = Math.round((y - g.oy) / g.step);
    if (col < 0 || row < 0 || col >= size || row >= size) return -1;
    return row * size + col;
  }
  function coords(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    if (blocked.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    void enableAudio();
    const p = coords(e);
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      gesture.current.zoom = view.current.zoom;
      gesture.current.moved = true;
    } else
      gesture.current = {
        ...p,
        time: performance.now(),
        point: pointAt(p.x, p.y),
        moved: false,
        pinch: 0,
        zoom: view.current.zoom,
      };
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!pointers.current.has(e.pointerId) || blocked.current) return;
    const p = coords(e),
      prev = pointers.current.get(e.pointerId)!;
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (pointers.current.size > 1) {
      const [a, b] = [...pointers.current.values()];
      if (g.pinch)
        changeZoom((g.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / g.pinch);
      return;
    }
    if (Math.hypot(p.x - g.x, p.y - g.y) < 7 && !g.moved) return;
    g.moved = true;
    if (panMode) {
      view.current.x += p.x - prev.x;
      view.current.y += p.y - prev.y;
      return;
    }
    if (g.pinch) return;
    const distance = Math.hypot(p.x - prev.x, p.y - prev.y),
      steps = Math.max(1, Math.ceil(distance / 5));
    for (let i = 0; i <= steps; i++)
      hit(
        pointAt(
          prev.x + ((p.x - prev.x) * i) / steps,
          prev.y + ((p.y - prev.y) * i) / steps,
        ),
      );
  }
  function up(e: React.PointerEvent<HTMLCanvasElement>) {
    const g = gesture.current;
    if (pointers.current.has(e.pointerId) && !g.moved && !g.pinch && !panMode)
      hit(g.point, performance.now() - g.time > 450);
    pointers.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
  }
  useEffect(() => {
    if (!mode || !canvas.current) return;
    const el = canvas.current,
      c = el.getContext("2d")!;
    let frame = 0,
      last = performance.now();
    function draw(now: number) {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;
      const r = el.getBoundingClientRect(),
        dpr = Math.min(devicePixelRatio || 1, 2);
      if (
        el.width !== Math.round(r.width * dpr) ||
        el.height !== Math.round(r.height * dpr)
      ) {
        el.width = Math.round(r.width * dpr);
        el.height = Math.round(r.height * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, r.width, r.height);
      const b = boardRef.current,
        v = view.current,
        size = b.size;
      const step = (Math.min(r.width, r.height) / (size + 1)) * v.zoom;
      const limitX = Math.max(0, (step * (size + 1) - r.width) / 2),
        limitY = Math.max(0, (step * (size + 1) - r.height) / 2);
      v.x = Math.max(-limitX, Math.min(limitX, v.x));
      v.y = Math.max(-limitY, Math.min(limitY, v.y));
      const ox = (r.width - step * (size - 1)) / 2 + v.x,
        oy = (r.height - step * (size - 1)) / 2 + v.y;
      geometry.current = { step, ox, oy, width: r.width, height: r.height };
      const bg = c.createLinearGradient(0, 0, r.width, r.height);
      bg.addColorStop(0, "#f4d39b");
      bg.addColorStop(1, "#bb7f3d");
      c.fillStyle = bg;
      c.fillRect(0, 0, r.width, r.height);
      c.strokeStyle = "#83552166";
      c.lineWidth = 0.7;
      for (let i = 0; i < size; i++) {
        const x = ox + i * step,
          y = oy + i * step;
        c.beginPath();
        c.moveTo(x, oy);
        c.lineTo(x, oy + (size - 1) * step);
        c.moveTo(ox, y);
        c.lineTo(ox + (size - 1) * step, y);
        c.stroke();
      }
      const material =
        materials.find((m) => m.id === settingsRef.current.material) ||
        materials[0];
      b.cells.forEach((stone, i) => {
        if (!stone) return;
        const x = ox + (i % size) * step,
          y = oy + Math.floor(i / size) * step,
          radius = step * (modeRef.current === "blast" ? 0.47 : 0.43);
        if (x < -step || x > r.width + step || y < -step || y > r.height + step)
          return;
        const g = c.createRadialGradient(
          x - radius * 0.35,
          y - radius * 0.45,
          radius * 0.05,
          x,
          y,
          radius,
        );
        g.addColorStop(0, stone === 1 ? "#73828a" : "#ffffff");
        g.addColorStop(0.38, stone === 1 ? "#28333a" : material.color);
        g.addColorStop(
          1,
          stone === 1
            ? "#080e16"
            : material.id === "ceramic"
              ? "#c9bca4"
              : material.color,
        );
        const raised = modeRef.current === "blast";
        c.fillStyle = raised ? "#37241666" : "#583a2855";
        if (raised) {
          c.shadowColor = "#32211499";
          c.shadowBlur = radius * 0.3;
          c.shadowOffsetY = radius * 0.18;
        }
        c.beginPath();
        c.ellipse(x + 1, y + radius * 0.25, radius, radius, 0, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        c.shadowOffsetY = 0;
        if (raised) {
          c.fillStyle = stone === 1 ? "#050a0f" : "#aa9f88";
          c.beginPath();
          c.ellipse(
            x,
            y + radius * 0.15,
            radius,
            radius * 0.86,
            0,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, y, radius, radius * (raised ? 0.9 : 1), 0, 0, Math.PI * 2);
        c.fill();
        if (raised) {
          c.strokeStyle = stone === 1 ? "#c8e2ff66" : "#ffffffcc";
          c.lineWidth = Math.max(1, radius * 0.045);
          c.beginPath();
          c.ellipse(
            x,
            y - radius * 0.03,
            radius * 0.87,
            radius * 0.75,
            0,
            Math.PI * 1.1,
            Math.PI * 1.8,
          );
          c.stroke();
          const shine = c.createRadialGradient(
            x - radius * 0.3,
            y - radius * 0.4,
            0,
            x - radius * 0.3,
            y - radius * 0.4,
            radius * 0.43,
          );
          shine.addColorStop(0, stone === 1 ? "#ffffff99" : "#ffffffdd");
          shine.addColorStop(1, "#ffffff00");
          c.fillStyle = shine;
          c.beginPath();
          c.ellipse(
            x - radius * 0.3,
            y - radius * 0.4,
            radius * 0.43,
            radius * 0.26,
            -0.5,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
      });
      if (modeRef.current !== "clean")
        for (const t of targets(b)) {
          const x = ox + (t.point % size) * step,
            y = oy + Math.floor(t.point / size) * step;
          c.fillStyle = "#ffed99";
          c.shadowColor = "#fff5b6";
          c.shadowBlur = 9;
          c.beginPath();
          c.arc(x, y, step * 0.15, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
          c.strokeStyle = "#fff3b3bb";
          c.beginPath();
          c.arc(x, y, step * 0.3, 0, Math.PI * 2);
          c.stroke();
        }
      const hold = gesture.current;
      if (
        pointers.current.size === 1 &&
        !hold.moved &&
        now - hold.time > 120 &&
        hold.point >= 0
      ) {
        c.strokeStyle = "#fff5a5";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(
          ox + (hold.point % size) * step,
          oy + Math.floor(hold.point / size) * step,
          step * 0.7,
          -Math.PI / 2,
          -Math.PI / 2 + Math.min(1, (now - hold.time) / 450) * Math.PI * 2,
        );
        c.stroke();
      }
      if (!blocked.current)
        particles.current.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 4 * dt;
          p.life -= dt;
        });
      particles.current = particles.current.filter((p) => p.life > 0);
      for (const p of particles.current) {
        c.globalAlpha = Math.min(1, p.life * 2);
        c.fillStyle = p.color;
        const x = ox + p.x * step,
          y = oy + p.y * step,
          s = Math.max(2, p.size * step);
        if (["jelly", "gold", "jade"].includes(material.id)) {
          c.beginPath();
          c.ellipse(
            x,
            y,
            s,
            material.id === "gold" ? s * 0.45 : s,
            now / 500,
            0,
            Math.PI * 2,
          );
          c.fill();
        } else if (material.id === "ice") {
          c.beginPath();
          c.moveTo(x, y - s * 2);
          c.lineTo(x + s, y + s);
          c.lineTo(x - s, y);
          c.closePath();
          c.fill();
        } else c.fillRect(x, y, s, s);
      }
      c.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [mode]);
  const progress = Math.round(
    100 * (1 - board.cells.filter(Boolean).length / initial),
  );
  const title =
    mode === "blast"
      ? "疯狂提子"
      : mode === "zen"
        ? "禅意棋境"
        : "棋盘清洁大师";
  const settingsPanel = settingsOpen && (
    <div className="relaxShade">
      <section
        className="relaxSettings"
        role="dialog"
        aria-modal="true"
        aria-label="解压设置"
      >
        <div className="relaxLine">
          <h2>专属解压设置</h2>
          <button aria-label="关闭设置" onClick={() => setSettingsOpen(false)}>
            <X />
          </button>
        </div>
        <p>合成环境音与棋子音效 · 设置自动保存在本机</p>
        <label className="relaxToggle">
          <input
            type="checkbox"
            checked={activeSound}
            onChange={async (e) => {
              const sound = e.target.checked;
              if (sound)
                try {
                  await audio.current?.unlock();
                } catch {}
              setSettings((v) => ({
                ...v,
                [mode === "blast" ? "blastSound" : "sound"]: sound,
              }));
            }}
          />
          棋子与环境声
        </label>
        {(
          [
            ["effects", "棋子音量"],
            ["ambience", "环境音量"],
            ["vibration", "触觉强度"],
          ] as const
        ).map(([key, label]) => (
          <label className="relaxRange" key={key}>
            <span>
              {label}
              <b>{Math.round(settings[key] * 100)}%</b>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step=".05"
              value={settings[key]}
              onChange={(e) =>
                setSettings((v) => ({ ...v, [key]: +e.target.value }))
              }
            />
          </label>
        ))}
        {!Capacitor.isNativePlatform() && (
          <small>触觉反馈在 Android / iOS 应用内生效</small>
        )}
        <label className="relaxRange">
          视觉效果
          <select
            value={settings.intensity}
            onChange={(e) =>
              setSettings((v) => ({ ...v, intensity: +e.target.value }))
            }
          >
            <option value="0">柔和</option>
            <option value="1">爽快</option>
            <option value="2">强烈</option>
          </select>
        </label>
        <label className="relaxRange">
          环境声音
          <select
            value={settings.environment}
            onChange={(e) =>
              setSettings((v) => ({ ...v, environment: e.target.value }))
            }
          >
            {[
              ["rain", "竹林听雨"],
              ["water", "山间流水"],
              ["fire", "壁炉柴火"],
              ["sea", "海浪沙滩"],
              ["wind", "雪夜风声"],
              ["none", "纯棋子"],
            ].map(([v, name]) => (
              <option key={v} value={v}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button className="relaxPrimary" onClick={() => setSettingsOpen(false)}>
          完成
        </button>
      </section>
    </div>
  );
  if (!mode)
    return (
      <main className="relaxApp relaxHub">
        <header className="relaxHeader">
          <button aria-label="返回大厅" onClick={close}>
            <ArrowLeft />
          </button>
          <div>
            <span>ZEN · CRUSH · RELAX</span>
            <h1>休闲解压区</h1>
          </div>
          <button aria-label="解压设置" onClick={() => setSettingsOpen(true)}>
            <Settings2 />
          </button>
          <SoundButton />
        </header>
        <div className="relaxIntro">
          <span>把烦恼，留在棋盘之外。</span>
          <p>
            一划提子 · 一触爆破 · 慢慢清空
            <br />
            无需题库，离线也能玩，不影响竞技成绩。
          </p>
        </div>
        <section className="relaxModes">
          <button className="relaxMode blast" onClick={() => start("blast")}>
            <Flame />
            <span>BLAST</span>
            <h2>狂暴提子</h2>
            <p>一图一提 / 猫咪助威 / 立体爆破</p>
            <b>
              即刻释放 <Play size={16} />
            </b>
          </button>
          <button className="relaxMode zen" onClick={() => start("zen")}>
            <Leaf />
            <span>ZEN</span>
            <h2>禅意棋境</h2>
            <p>没有分数，没有倒计时。只有轻柔提子。</p>
            <b>
              放慢呼吸 <Play size={16} />
            </b>
          </button>
          <button className="relaxMode clean" onClick={() => start("clean")}>
            <Sparkles />
            <span>CLEAN</span>
            <h2>棋盘清洁大师</h2>
            <p>从杂乱到整洁，逐级探索更大的棋盘。</p>
            <b>
              开始整理 <Play size={16} />
            </b>
          </button>
        </section>
        <div className="relaxChallenges">
          <button onClick={() => start("blast", true)}>
            <Zap />
            60 秒极速挑战
          </button>
          <button onClick={() => start("blast", false, 0, true)}>
            <Flame />
            一手屠龙 · 30–42 子
          </button>
          <label>
            <input
              type="checkbox"
              checked={infinite}
              onChange={(e) => setInfinite(e.target.checked)}
            />
            清空后深入下一重主题世界
          </label>
        </div>
        <div className="relaxLevels">
          <span>清洁关卡</span>
          {cleanSizes.map((n, i) => (
            <button
              key={n}
              disabled={i > record.unlocked}
              onClick={() => start("clean", false, i)}
            >
              {n}×{n}
              {i > record.unlocked ? " · 未解锁" : ""}
            </button>
          ))}
        </div>
        <footer className="relaxRecords">
          <span>
            <Trophy size={16} />
            本机记录
          </span>
          <b>累计提子 {record.total.toLocaleString()}</b>
          <span>最高积分 {record.best.toLocaleString()}</span>
          <span>最长连提 ×{record.combo}</span>
          <span>风暴 {record.storms} 次</span>
        </footer>
        {storageError && (
          <p role="status">本机存储不可用，退出后进度可能无法保留。</p>
        )}
        {settingsPanel}
      </main>
    );
  return (
    <main className={`relaxApp relaxGame relax-${mode} world-${depth % 5}`}>
      <header className="relaxHeader">
        <button aria-label="返回解压区" onClick={exitGame}>
          <ArrowLeft />
        </button>
        <div>
          <span>
            {mode === "zen"
              ? "慢一点，也很好"
              : mode === "clean"
                ? themes[depth % themes.length]
                : "ZEN CRUSH · 连续提子"}
          </span>
          <h1>{title}</h1>
        </div>
        <button aria-label="暂停" onClick={() => setPaused(true)}>
          <Pause />
        </button>
        <button aria-label="解压设置" onClick={() => setSettingsOpen(true)}>
          <Settings2 />
        </button>
        <SoundButton />
      </header>
      <aside className={"relaxStats" + (mode === "blast" ? " blastStats" : "")}>
        {mode === "zen" ? (
          <>
            <Leaf />
            <h2>不必赶路</h2>
            <p>
              点击金色光点
              <br />
              或轻轻划过棋盘
            </p>
            <span>没有输赢，随时停下。</span>
          </>
        ) : mode === "clean" ? (
          <>
            <Sparkles />
            <span>清理进度</span>
            <strong>{Math.max(0, progress)}%</strong>
            <progress value={progress} max="100" />
            <p>
              第 {stage + 1} 关 · {board.size}×{board.size}
            </p>
            <small>
              滑动收走棋子
              <br />
              长按扩大清洁范围
            </small>
          </>
        ) : (
          <>
            <div
              className="blastCompanion"
              aria-label={
                cat.mood === "idle" ? "猫咪正在认真看棋" : "猫咪为提子欢呼"
              }
            >
              <div key={cat.serial} className={"blastCat " + cat.mood} />
              <div className="catSpeech" role="status">
                {cat.mood === "idle"
                  ? "这一手，看你的！"
                  : cat.mood === "wow"
                    ? `哇！一口气 ${cat.count} 子！`
                    : cat.mood === "proud"
                      ? "喵～太厉害啦！"
                      : `漂亮！提走 ${cat.count} 子`}
              </div>
            </div>
            <div className="blastNumbers">
              <span>当前积分</span>
              <strong>{score.toLocaleString()}</strong>
              <span>
                提子 <b>{taken}</b> · 连击 <b>×{combo}</b>
              </span>
              {timed && <div className="relaxTimer">{remaining}s</div>}
            </div>
          </>
        )}
      </aside>
      <section
        className={"relaxBoardWrap" + (diving ? " relaxDive" : "")}
        aria-label="互动棋盘"
      >
        {mode === "blast" && cat.serial > 0 && (
          <div key={cat.serial} className="blastShock" aria-hidden="true">
            <span>+{cat.count}</span>
          </div>
        )}
        <canvas
          ref={canvas}
          className="relaxCanvas"
          tabIndex={0}
          aria-label={
            mode === "clean"
              ? "滑动清理棋盘，双指缩放；键盘方向键移动，回车清理"
              : "点击或滑过金色光点提子，长按蓄力；回车提子"
          }
          onKeyDown={(e) => {
            const b = boardRef.current;
            if (
              [
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
                "Enter",
                " ",
              ].includes(e.key)
            )
              e.preventDefault();
            if (e.key.startsWith("Arrow"))
              keyboardPoint.current = Math.max(
                0,
                Math.min(
                  b.cells.length - 1,
                  keyboardPoint.current +
                    ({
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -b.size,
                      ArrowDown: b.size,
                    }[e.key] || 0),
                ),
              );
            if (e.key === "Enter" || e.key === " ") {
              void enableAudio();
              hit(
                mode === "clean"
                  ? keyboardPoint.current
                  : (targets(b)[0]?.point ?? -1),
                e.shiftKey,
              );
            }
          }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={(e) => {
            pointers.current.delete(e.pointerId);
            gesture.current.moved = true;
          }}
          onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
        />
        {(paused || finished || cleared) && (
          <div className="relaxBoardOverlay">
            <h2>{finished ? "挑战完成" : cleared ? "完美清空" : "休息一下"}</h2>
            <p>
              {finished
                ? `提子 ${taken} · 积分 ${score.toLocaleString()}`
                : cleared
                  ? "整整齐齐，心也轻了一点。"
                  : "棋盘会在这里等你。"}
            </p>
            <button
              className="relaxPrimary"
              onClick={() => {
                if (finished) start(mode, timed, stage);
                else if (cleared) nextClean();
                else {
                  void enableAudio();
                  setPaused(false);
                }
              }}
            >
              {finished
                ? "再来一次"
                : cleared
                  ? infinite
                    ? "进入下一重世界"
                    : stage === 5
                      ? "再清理一盘"
                      : "解锁下一关"
                  : "继续"}
            </button>
            <button onClick={exitGame}>返回解压区</button>
          </div>
        )}
        <div className="relaxFeedback" role="status">
          {mode !== "zen" && message}
        </div>
      </section>
      <aside className="relaxActions">
        {mode === "blast" && (
          <>
            <span>太极能量 {energy}/50</span>
            <progress value={energy} max="50" />
            <button
              className="relaxPrimary"
              disabled={energy < 50 || paused || finished}
              onClick={storm}
            >
              <Zap />
              太极风暴
            </button>
            <button
              disabled={paused || finished}
              onClick={() => {
                cancelTimers();
                commit(makeBlastBoard(Math.random, true));
                resetView();
                particles.current = [];
                setCat((v) => ({ ...v, mood: "idle" }));
                setMessage("找到最后一口气，一手屠龙");
              }}
            >
              <Flame />
              巨龙棋块
            </button>
          </>
        )}
        <label className="relaxMaterial">
          棋子材质
          <select
            value={settings.material}
            onChange={(e) => {
              const material = e.target.value;
              setSettings((v) => ({ ...v, material }));
              if (activeSound) {
                if (mode === "blast")
                  void audio.current?.blast(material, 8, settings.effects);
                else void audio.current?.impact(material, 8, settings.effects);
              }
            }}
          >
            {materials.map((m) => (
              <option value={m.id} key={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={async () => {
            if (!activeSound)
              try {
                await audio.current?.unlock();
              } catch {}
            setSettings((v) => ({
              ...v,
              [mode === "blast" ? "blastSound" : "sound"]: !activeSound,
            }));
          }}
        >
          {activeSound ? <Volume2 /> : <VolumeX />}声音
          {activeSound ? "开" : "关"}
        </button>
        <button
          onClick={() => {
            setPaused(true);
            setMessage("点击继续可保留当前棋盘");
          }}
        >
          <Pause />
          休息
        </button>
        <button onClick={() => start(mode, timed, stage)}>
          <RotateCcw />
          重新开始
        </button>
      </aside>
      <footer className="relaxGameFooter">
        <span>
          {mode === "clean"
            ? "滑动清理 · 双指缩放 · 拖动模式移动视野"
            : mode === "blast"
              ? "每次一个棋形 · 点击金点 · 长按蓄力爆破"
              : "金点提子 · 滑动连提 · 长按 0.45 秒蓄力"}
        </span>
        <div>
          <button
            aria-label="缩小"
            onClick={() => changeZoom(zoom / 1.3)}
            disabled={zoom <= 1}
          >
            <Minus />
          </button>
          <button onClick={() => resetView()} aria-label="重置视野">
            {zoom.toFixed(1)}×
          </button>
          <button
            aria-label="放大"
            onClick={() => changeZoom(zoom * 1.3)}
            disabled={zoom >= 8}
          >
            <Plus />
          </button>
          <button
            className={panMode ? "selected" : ""}
            onClick={() => setPanMode((v) => !v)}
          >
            <Move />
            {panMode ? "拖动中" : "拖动"}
          </button>
        </div>
      </footer>
      {settingsPanel}
    </main>
  );
}
