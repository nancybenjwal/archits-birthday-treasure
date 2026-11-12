import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "pumba-music-v1";
const defaults = { muted: false, volume: 0.15 };

/** One music player per game, with preferences separate from chapter progress. */
export function useBackgroundMusic(src: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const cue = useRef<{timer: ReturnType<typeof setTimeout>; position:number} | null>(null);
  const cancelCue = useCallback(() => {
    if (!cue.current) return;
    clearTimeout(cue.current.timer);
    const position = cue.current.position;
    cue.current = null;
    audio.current?.pause();
    try { if(audio.current) audio.current.currentTime = position; } catch { /* Optional seek. */ }
  }, []);
  const requested = useRef(false);
  const generation = useRef(0);
  const resumeOnVisible = useRef(false);
  const [preferences, setPreferences] = useState(defaults);
  const latestPreferences = useRef(preferences);
  latestPreferences.current = preferences;
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) setPreferences({
        muted: typeof saved.muted === "boolean" ? saved.muted : defaults.muted,
        volume: typeof saved.volume === "number" && Number.isFinite(saved.volume)
          ? Math.max(0, Math.min(1, saved.volume)) : defaults.volume,
      });
    } catch { /* Preferences are optional. */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (audio.current) {
      audio.current.muted = latestPreferences.current.muted;
      audio.current.volume = latestPreferences.current.volume;
    }
    if (loaded) {
      try { localStorage.setItem(KEY, JSON.stringify(preferences)); } catch { /* Keep playing in memory. */ }
    }
  }, [preferences, loaded]);

  const pause = useCallback(() => {
    cancelCue();
    generation.current++;
    resumeOnVisible.current = false;
    requested.current = false;
    audio.current?.pause();
    setPlaying(false);
  }, [cancelCue]);

  useEffect(() => {
    return () => {
      cancelCue();
      generation.current++;
      resumeOnVisible.current = false;
      requested.current = false;
      if (audio.current) {
        audio.current.onerror = null;
        audio.current.pause();
        audio.current = null;
      }
    };
  }, [src]);

  // A bounded victory excerpt uses the same player; never a second loop.
  const playCue = useCallback((seconds: number) => {
    if (!src || latestPreferences.current.muted || latestPreferences.current.volume <= 0 || document.hidden) return;
    cancelCue();
    try {
      if (!audio.current) { audio.current = new Audio(); audio.current.src = src; audio.current.preload = "metadata"; }
      const player = audio.current, position = player.currentTime || 0;
      requested.current = false; resumeOnVisible.current = false;
      player.loop = false; player.muted = false; player.volume = latestPreferences.current.volume;
      player.currentTime = 0;
      cue.current = { position, timer: setTimeout(() => { cancelCue(); setPlaying(false); }, seconds * 1000) };
      setPlaying(true);
      void player.play().catch(() => { cancelCue(); setPlaying(false); setUnavailable(true); });
    } catch { cancelCue(); setPlaying(false); }
  }, [src, cancelCue]);

  // Initial playback requires a click; visibility can resume a previously active player.
  const start = useCallback(() => {
    if (!src || typeof Audio === "undefined" || requested.current || document.hidden) return;
    requested.current = true;
    const token = ++generation.current;
    const fail = () => {
      if (generation.current !== token) return;
      requested.current = false;
      resumeOnVisible.current = false;
      audio.current?.pause();
      setPlaying(false);
      setUnavailable(true);
    };
    try {
      if (!audio.current) {
        audio.current = new Audio();
        audio.current.preload = "metadata";
        audio.current.src = src;
      }
      audio.current.loop = true;
      audio.current.muted = latestPreferences.current.muted;
      audio.current.volume = latestPreferences.current.volume;
      audio.current.onerror = fail;
      setUnavailable(false);
      setPlaying(true);
      void audio.current.play().catch(fail);
    } catch { fail(); }
  }, [src]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        const wasPlaying = requested.current;
        pause();
        resumeOnVisible.current = wasPlaying;
      } else {
        const shouldResume = resumeOnVisible.current;
        resumeOnVisible.current = false;
        const { muted, volume } = latestPreferences.current;
        if (shouldResume && !muted && volume > 0) start();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [pause, start]);

  return {
    playing, unavailable, start, pause, playCue,
    muted: preferences.muted,
    volume: preferences.volume,
    toggleMute: () => setPreferences((p) => ({ ...p, muted: !p.muted })),
    setVolume: (volume: number) => setPreferences((p) => ({ ...p, volume: Math.max(0, Math.min(1, volume)) })),
  };
}
