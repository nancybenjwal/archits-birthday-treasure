# Chapter 4 — supplied birthday recordings

## Replace the three YouTube recordings

Edit **`src/game/chapterFourVideos.ts` → `chapterFourYouTubeIds`**:

```ts
parents: '', // Legacy combined source; use parentBirthdayVideos below
family: 'RYGh4h-xORQ',  // Family
friends: '9KG-6R02wUQ', // Friends
```

Family uses Nancy's supplied `RYGh4h-xORQ`; Friends uses her combined
video. Aai and Baba have separate real recordings configured in `parentBirthdayVideos`
in the same file. Replace each
value with the real video's ID, not its complete URL: `https://youtu.be/ID`
or `https://www.youtube.com/watch?v=ID` both use `ID`. The uploads must permit
embedding. Unlisted videos are accessible to anyone with their link.

The [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference)
loads only when a configured envelope is opened. After the existing envelope-opening animation, the player attempts unmuted
playback. If the browser blocks it, **Play birthday message ❤️** provides a one-click
fallback. The iframe explicitly permits autoplay. Refreshing a saved video
screen does not autoplay. Only a PLAYING → ENDED sequence earns watched status. Cueing, opening, pausing,
loading failure and playback errors do not. Each envelope has independent
saved progress even when the same test ID is used. Retry recreates the player;
Replay restarts it through a user click. Leaving pauses/destroys the player,
and late events are ignored. No YouTube Data API key or paid service is used.

For an optional local recording, leave its YouTube ID empty and set the section's
`src` in `chapterFour.sections` in `src/game/content.ts`, e.g.
`/videos/aai-baba.mp4`. Optional `poster` and `captions` accept a local image
and WebVTT file. With neither source configured the existing placeholder
appears without media requests and never counts as watched. Use genuine
Nancy-supplied recordings; keep originals outside public/src.

YouTube uses inline embedded controls. Local videos retain native controls and
metadata-only preloading.
A chapter stores the open envelope, approximate playback position, ended-video
IDs and earned completion under the existing localStorage key. Opening,
pausing, an error, or backing out does not count as watched. All three configured
players must report playback ended to reveal the final message. Replaying deduplicates watched IDs.
Refreshing never autoplays video or background music.

Background music pauses during video playback, and resumes only if it had
been playing and current music preferences still allow playback. Pause, end,
error and leaving the chapter release that pause. Existing Sound controls
provide a user-initiated recovery if the browser blocks music playback.

There is no development-preview bypass. The final message is available only
after all three sections have earned watched status.

The final Continue opens the approved eyes-closed gift surprise. Chapter 4
is the last chapter; there is no Chapter 5, timer or automatic transition.
Nancy personally fetches/presents the hidden gift; the app does not detect it.
The saved `continuation` screen ID is retained for compatibility. Back and
Voyage remain available; there is no prominent next-chapter action. The
previously planned `yourCare` memory is not inserted into this chapter.

Palette: matched to Nancy's supplied couple photo — soft teal-blue kurta,
ivory/champagne embroidered waistcoat, and rose-pink garlands. Chapter 4 uses
deeper teal shades for readable surfaces, ivory envelopes and pink seals.
The reference photo is not displayed or added as a game asset.

Autoplay startup uses one `loadVideoById` command. Do not cue and immediately
play: the asynchronous cue can reset startup back to the thumbnail. A stalled
start retains a one-click fallback through buffering; it never retries itself.
The older test ID `yv0oZ-tt8WM` returned YouTube error 150 (embedding refused)
in real-browser testing. Family uses Nancy’s supplied `RYGh4h-xORQ`; Friends uses Nancy’s supplied `9KG-6R02wUQ`. Aai uses `MmWZ1G-Arcw` and Baba uses `FgvYIDfX1VU`.

## Shared immersive player (current)

All Chapter 4 video categories now use `src/game/FullscreenVideo.tsx` and its
scoped stylesheet. YouTube opens the full-viewport player first, attempts audible
playback, then requests native fullscreen only after its actual PLAYING event.
Requesting fullscreen first consumed user activation and blocked first-open autoplay
in a clean Chrome profile. If activation expires or fullscreen is denied, the same
opaque full-viewport player remains. Local files retain their direct-click native
fullscreen request. YouTube controls stay native, with
Play video / Retry recovery when needed; local files retain native controls and
object-fit contain. Original video IDs/configuration are unchanged.

Close, Escape and native fullscreen exit remove the player and restore prior
music. Parents return to Messages, Family/Friends to their own message sections,
and the childhood clip to the same gallery position. Genuine ended events earn
watched flags but never navigate. Refresh retains progress without autoplay.

## Aai & Baba personal messages

The gallery ends at the original handwritten messages. Set
`parentBirthdayVideos.aai.youtubeId` and
`parentBirthdayVideos.baba.youtubeId` in `src/game/chapterFourVideos.ts`.
Do not populate the legacy combined `parents` ID. Parent playback buttons appear
only for configured recordings; there is no Coming soon panel. Both reuse FullscreenVideo;
closing returns to their message section. Both PLAYING → ENDED sequences are
required to earn the existing parents watched flag for new players. Existing
earned parent/completion flags are retained. Reading documents does not count.

The parents screen uses simple From Aai / From Baba tabs. Aai's two original
JPEG scans appear together on desktop and stack on mobile. Baba's full-page
letter and poem remain separate. The original supplied PDFs are retained.
Clicking any page opens the dark, icon-controlled zoom viewer; no handwriting
is transcribed, cropped or recreated. Back to Album / Back to Messages are at
the top. The temporary parent preview route and component have been removed.

Nancy's final parent recordings replace the temporary test IDs in
`parentBirthdayVideos`: Aai uses `MmWZ1G-Arcw` and Baba uses `FgvYIDfX1VU`.
Both continue using the shared fullscreen player and independent watched tracking.

Design B is integrated: desktop shows both Aai scans together, or Baba's separate
letter and poem; mobile stacks them. Each document opens its own zoomable view.
Page controls appear only inside Aai's single-page enlarged viewer, not on the
spread. The original scan photographs match the approved mockup; all supplied
PDFs remain unchanged. Video configuration and watched-state handling are unchanged.
The approved design supersedes the temporary comparison mockups; no preview pages
or screenshot assets are part of the production build.
