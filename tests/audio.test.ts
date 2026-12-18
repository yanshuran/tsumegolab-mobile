import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSound,
  soundDefaults,
  trackFor,
  cues,
  musicTracks,
  midiHz,
} from "../src/audioScore";
test("audio settings validate storage and preserve mute and zero volumes", () => {
  assert.deepEqual(normalizeSound(null), soundDefaults);
  const v = normalizeSound({
    enabled: false,
    master: -1,
    music: 5,
    effects: NaN,
    ambience: 0,
    track: "bad",
  });
  assert.equal(v.enabled, false);
  assert.equal(v.master, 0);
  assert.equal(v.music, 1);
  assert.equal(v.effects, soundDefaults.effects);
  assert.equal(v.ambience, 0);
  assert.equal(v.track, "auto");
});
test("scene music follows auto mode but honors manual selection", () => {
  assert.equal(trackFor("lobby", "auto"), "sakura");
  assert.equal(trackFor("zen", "auto"), "bamboo");
  assert.equal(trackFor("clean", "auto"), "stars");
  assert.equal(trackFor("zen", "sakura"), "sakura");
});
test("scores have bounded short cues and pentatonic melodies with rests", () => {
  Object.values(cues).forEach((notes) =>
    notes.forEach((n) => {
      assert.ok(n.frequency > 0 && n.frequency < 4000);
      assert.ok(n.duration > 0 && n.duration <= 0.6);
      assert.ok(n.gain > 0 && n.gain <= 0.12);
    }),
  );
  Object.values(musicTracks).forEach((track) => {
    assert.equal(track.melody.length, 32);
    assert.ok(track.melody.includes(null));
    track.melody.forEach((n) => {
      if (n !== null) assert.ok([0, 2, 4, 7, 9].includes(n % 12));
    });
  });
  assert.equal(midiHz(69), 440);
});

test("removed recording preference falls back to scene music without changing volume", () => {
  const settings = normalizeSound({ track: "karma", music: 0.42, enabled: false });
  assert.equal(settings.track, "auto");
  assert.equal(settings.music, 0.42);
  assert.equal(settings.enabled, false);
  assert.equal(trackFor("lobby", settings.track), "sakura");
});
