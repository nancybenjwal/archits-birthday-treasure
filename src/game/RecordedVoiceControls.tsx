import { useEffect, useState } from "react";
import type { Narration } from "./content";
import { narrationSupported, playNarration, stopNarration } from "./narration";

export function RecordedVoiceControls({ narration }: { narration: Narration }) {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(narrationSupported(narration));
    setPlaying(false);
    return stopNarration;
  }, [narration]);

  if (!narration.audio) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className="rounded-full border-2 border-border bg-card px-3 py-1 text-sm font-semibold disabled:opacity-40"
        disabled={!supported || playing}
        onClick={() => {
          setPlaying(true);
          if (!playNarration(narration, () => setPlaying(false))) setPlaying(false);
        }}
      >
        Play message
      </button>
      <button
        type="button"
        className="rounded-full border-2 border-border bg-card px-3 py-1 text-sm font-semibold disabled:opacity-40"
        disabled={!playing}
        onClick={() => {
          stopNarration();
          setPlaying(false);
        }}
      >
        Stop message
      </button>
      {!supported && <span role="status" className="text-sm text-muted-foreground">Recording unavailable in this browser.</span>}
    </div>
  );
}
