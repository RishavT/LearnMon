// SPDX-License-Identifier: GPL-3.0-or-later
const STORAGE_KEY = "learnmon-city.audio";
const MUSIC = new Set(["city", "home", "repair", "restored"]);
const EFFECTS = {
  run: "run",
  change: "change",
  undo: "undo",
  failed: "failed",
  repaired: "repaired",
  restored: "shared",
};
const CROSSFADE = 0.42;

function readPreferences() {
  try {
    const saved = JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY));
    return { music: saved?.music === true, effects: saved?.effects === true };
  } catch {
    return { music: false, effects: false };
  }
}

export function createCityAudio() {
  let preferences = readPreferences();
  let context;
  let musicBus;
  let effectBus;
  let scene = "city";
  let music;
  let pendingScene;
  let sceneRequest = 0;
  let effectRequest = 0;
  let effect;
  const retiring = new Set();
  const buffers = new Map();

  function load(filename) {
    if (!buffers.has(filename)) {
      const url = new URL(`./assets/audio/${filename}`, import.meta.url);
      const request = fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error("Audio asset unavailable");
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data))
        .catch(() => {
          buffers.delete(filename);
          return undefined;
        });
      buffers.set(filename, request);
    }
    return buffers.get(filename);
  }

  function makeSource(buffer, bus, loop = false) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(gain);
    gain.connect(bus);
    source.onended = () => {
      retiring.delete(source);
      source.disconnect();
      gain.disconnect();
      if (effect?.source === source) effect = undefined;
    };
    return { source, gain: gain.gain };
  }

  function canPlay(kind) {
    return preferences[kind] && !document.hidden && context?.state === "running";
  }

  async function syncMusic() {
    if (!canPlay("music") || music?.scene === scene || pendingScene === scene) return;
    const requested = scene;
    const request = ++sceneRequest;
    pendingScene = requested;
    const buffer = await load(`${requested}.mp3`);
    if (request !== sceneRequest) return;
    pendingScene = undefined;
    if (!buffer || !canPlay("music")) return;

    const now = context.currentTime;
    const next = makeSource(buffer, musicBus, true);
    next.gain.setValueAtTime(0, now);
    next.gain.linearRampToValueAtTime(1, now + CROSSFADE);
    next.source.start(now);
    if (music) {
      const level = Math.min(1, (now - music.startedAt) / CROSSFADE);
      music.gain.cancelScheduledValues(now);
      music.gain.setValueAtTime(level, now);
      music.gain.linearRampToValueAtTime(0, now + CROSSFADE);
      music.source.stop(now + CROSSFADE);
      retiring.add(music.source);
    }
    music = { ...next, scene: requested, startedAt: now };
  }

  function stopMusic() {
    ++sceneRequest;
    pendingScene = undefined;
    music?.source.stop();
    music = undefined;
    for (const source of retiring) source.stop();
    retiring.clear();
  }

  function stopEffect() {
    ++effectRequest;
    effect?.source.stop();
    effect = undefined;
  }

  function setBusLevels() {
    if (!context) return;
    musicBus.gain.value = preferences.music && !document.hidden ? 0.68 : 0;
    effectBus.gain.value = preferences.effects && !document.hidden ? 0.60 : 0;
  }

  async function resume() {
    if (document.hidden || (!preferences.music && !preferences.effects)) return;
    try {
      if (!context) {
        const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioContext) return;
        context = new AudioContext();
        musicBus = context.createGain();
        effectBus = context.createGain();
        musicBus.connect(context.destination);
        effectBus.connect(context.destination);
      }
      await context.resume();
    } catch {
      return;
    }
    if (document.hidden) {
      void context.suspend().catch(() => {});
      return;
    }
    setBusLevels();
    void syncMusic();
  }

  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    setBusLevels();
    if (document.hidden) {
      stopEffect();
      void context.suspend().catch(() => {});
    } else {
      void resume();
    }
  });

  return {
    get preferences() {
      return { ...preferences };
    },

    configure(next) {
      preferences = { ...preferences, ...next };
      try {
        globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      } catch {
        // Audio settings can still work for the current page in private mode.
      }
      setBusLevels();
      if (!preferences.music) stopMusic();
      if (!preferences.effects) stopEffect();
      void syncMusic();
    },

    resume,

    setScreen(next) {
      if (!MUSIC.has(next) || next === scene) return;
      scene = next;
      ++sceneRequest;
      pendingScene = undefined;
      void syncMusic();
    },

    async cue(name) {
      if (!Object.hasOwn(EFFECTS, name) || !canPlay("effects")) return;
      const request = ++effectRequest;
      const buffer = await load(`${EFFECTS[name]}.wav`);
      if (!buffer || request !== effectRequest || !canPlay("effects")) return;

      const now = context.currentTime;
      if (effect) {
        effect.gain.setValueAtTime(1, now);
        effect.gain.linearRampToValueAtTime(0, now + 0.025);
        effect.source.stop(now + 0.025);
      }
      effect = makeSource(buffer, effectBus);
      effect.source.start(now);
    },
  };
}
