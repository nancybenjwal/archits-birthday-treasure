let ctx: AudioContext | null = null;
export function blip(kind: "click" | "good" | "bad" | "win", on: boolean) {
  if (!on || typeof window === "undefined" || typeof AudioContext === "undefined") return;
  try {
    ctx ??= new AudioContext();
  } catch { return; /* Sound effects must never block the game. */ }
  const notes = { click: [660], good: [520, 780], bad: [220, 160], win: [523, 659, 784, 1046] }[kind];
  notes.forEach((f, i) => {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    o.type = kind === "bad" ? "sawtooth" : "triangle";
    o.frequency.value = f;
    const t = ctx!.currentTime + i * 0.12;
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g).connect(ctx!.destination);
    o.start(t);
    o.stop(t + 0.3);
  });
}
