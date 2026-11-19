# Chapter 4 — supplied birthday recordings

## Replace the three YouTube recordings

Edit **`src/game/chapterFourVideos.ts` → `chapterFourYouTubeIds`**:

```ts
parents: 'mvxDH32p0Vw', // Aai & Baba
family: 'mvxDH32p0Vw',  // Family
friends: '9KG-6R02wUQ', // Friends
```

All three currently use Nancy's supplied unlisted **test** video. Replace each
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
in real-browser testing. Parents and Family still use `mvxDH32p0Vw`; Friends uses Nancy’s supplied `9KG-6R02wUQ`.

## Shared immersive player (current)

All Chapter 4 video categories now use `src/game/FullscreenVideo.tsx` and its
scoped stylesheet. Native fullscreen is requested synchronously in each watch
click (before the existing envelope animation). Unsupported/denied fullscreen
uses the same opaque full-viewport player. YouTube controls stay native, with
Play video / Retry recovery when needed; local files retain native controls and
object-fit contain. Original video IDs/configuration are unchanged.

Close, Escape and native fullscreen exit remove the player and restore prior
music. Parents return to Messages, Family/Friends to their own message sections,
and the childhood clip to the same gallery position. Genuine ended events earn
watched flags but never navigate. Refresh retains progress without autoplay.
