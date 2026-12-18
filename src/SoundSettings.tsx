import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Music2, Volume2, VolumeX, X } from "lucide-react";
import { arenaAudio } from "./audio";
import {
  musicTracks,
  soundDefaults,
  type SoundCue,
  type MusicTrack,
} from "./audioScore";
import "./sound.css";
export function SoundButton() {
  const settings = useSyncExternalStore(
    arenaAudio.subscribe,
    arenaAudio.snapshot,
  );
  return (
    <button
      className="soundButton"
      aria-label="音乐与音效"
      title="音乐与音效"
      onClick={() => window.dispatchEvent(new Event("arena:open-sound"))}
    >
      {settings.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}
export function SoundSettings() {
  const [open, setOpen] = useState(false),
    [unavailable, setUnavailable] = useState(false);
  const settings = useSyncExternalStore(
    arenaAudio.subscribe,
    arenaAudio.snapshot,
  );
  const dialog = useRef<HTMLElement>(null),
    previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => arenaAudio.install(), []);
  useEffect(() => {
    const show = () => setOpen(true),
      hide = () => setOpen(false);
    window.addEventListener("arena:open-sound", show);
    window.addEventListener("arena:close-sound", hide);
    return () => {
      window.removeEventListener("arena:open-sound", show);
      window.removeEventListener("arena:close-sound", hide);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    arenaAudio.overlay("sound-panel", true);
    arenaAudio.play("open");
    window.dispatchEvent(
      new CustomEvent("arena:sound-panel", { detail: true }),
    );
    dialog.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
      if (e.key === "Tab") {
        const nodes = [
          ...dialog.current!.querySelectorAll<HTMLElement>(
            'button:not(:disabled),input,select,[tabindex="0"]',
          ),
        ];
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialog.current)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      arenaAudio.overlay("sound-panel", false);
      arenaAudio.play("close");
      window.dispatchEvent(
        new CustomEvent("arena:sound-panel", { detail: false }),
      );
      previousFocus.current?.focus();
    };
  }, [open]);
  async function preview(cue: SoundCue) {
    try {
      await arenaAudio.unlock();
      arenaAudio.play(cue);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    }
  }
  if (!open) return null;
  return (
    <div
      className="soundShade"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <section
        ref={dialog}
        className="soundPanel"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sound-title"
      >
        <header>
          <div>
            <small>GO ARENA · SOUND STUDIO</small>
            <h2 id="sound-title">
              <Music2 />
              声音设置
            </h2>
          </div>
          <button aria-label="关闭声音设置" onClick={() => setOpen(false)}>
            <X />
          </button>
        </header>
        <label className="soundSwitch">
          {settings.enabled ? <Volume2 /> : <VolumeX />}
          <span>
            游戏声音<small>总开关包含大厅、对局和解压区</small>
          </span>
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => {
              arenaAudio.update({ enabled: e.target.checked });
              if (e.target.checked) void preview("open");
            }}
          />
        </label>
        <div className="soundSliders">
          {(
            [
              ["master", "总音量"],
              ["music", "背景音乐"],
              ["effects", "点击与游戏音效"],
              ["ambience", "解压环境声"],
            ] as const
          ).map(([key, title]) => (
            <label key={key}>
              <span>
                {title}
                <b>{Math.round(settings[key] * 100)}%</b>
              </span>
              <input
                aria-label={title}
                type="range"
                min="0"
                max="1"
                step=".05"
                value={settings[key]}
                onChange={(e) => arenaAudio.update({ [key]: +e.target.value })}
              />
            </label>
          ))}
        </div>
        <label className="soundTrack">
          背景曲目
          <select
            aria-label="背景曲目"
            value={settings.track}
            onChange={(e) =>
              arenaAudio.update({ track: e.target.value as MusicTrack })
            }
          >
            <option value="auto">随场景切换</option>
            {Object.entries(musicTracks).map(([key, t]) => (
              <option key={key} value={key}>
                {t.name} · {t.bpm} BPM
              </option>
            ))}
          </select>
        </label>
        <p>
          五声音阶拨弦与轻柔底音。对局、弹窗时音乐自动降低；切到后台暂停。解压环境声还需在解压设置内开启。
        </p>
        <div className="soundPreviews">
          {(
            [
              ["click", "按钮"],
              ["open", "打开窗口"],
              ["close", "关闭窗口"],
              ["stone", "落子"],
              ["reward", "奖励"],
              ["storm", "太极风暴"],
            ] as const
          ).map(([cue, label]) => (
            <button
              key={cue}
              data-sound="manual"
              disabled={!settings.enabled}
              onClick={() => void preview(cue)}
            >
              {label}试听
            </button>
          ))}
        </div>
        {unavailable && (
          <p role="status">声音未能启动，请检查设备媒体音量后再试。</p>
        )}
        <footer>
          <button onClick={() => arenaAudio.update(soundDefaults)}>
            恢复默认
          </button>
          <button className="soundDone" onClick={() => setOpen(false)}>
            完成
          </button>
        </footer>
      </section>
    </div>
  );
}
