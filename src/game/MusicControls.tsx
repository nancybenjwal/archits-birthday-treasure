import type { useBackgroundMusic } from "./useBackgroundMusic";

type Music = ReturnType<typeof useBackgroundMusic>;
export function MusicControls({ music, configured, resumeAdventure, resumeLabel = "Resume adventure" }: { music: Music; configured: boolean; resumeAdventure?: (() => void) | undefined; resumeLabel?: string }) {
  return (
    <div className="music-controls flex flex-wrap items-center justify-center gap-2">
      <button type="button" disabled={!configured}
        onClick={resumeAdventure ?? (music.playing ? music.pause : music.start)}
        className="rounded-full border-2 border-gold bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground disabled:opacity-40">
        {resumeAdventure ? resumeLabel : music.playing ? "Pause music" : music.unavailable ? "Retry music" : "Start / Resume music"}
      </button>
      <button type="button" onClick={music.toggleMute} aria-pressed={music.muted} aria-label="Mute music"
        className="rounded-full border-2 border-gold bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground">
        {music.muted ? "Music muted" : "Music unmuted"}
      </button>
      <label className="flex items-center gap-2 text-sm">
        Music volume ({Math.round(music.volume * 100)}%)
        <input aria-label="Music volume" type="range" min="0" max="1" step="0.05" value={music.volume}
          onChange={(event) => music.setVolume(Number(event.target.value))}
          className="w-24 accent-gold" />
      </label>
      {(!configured || music.unavailable) && <span className="text-sm">{configured ? "Music unavailable. Retry or keep playing." : "Music not added yet."}</span>}
    </div>
  );
}
