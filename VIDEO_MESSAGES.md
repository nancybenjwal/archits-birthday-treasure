# Chapter 4 — supplied birthday recordings

Configure the three entries in `chapterFour.sections` in `src/game/content.ts`:

| ID | Envelope | Suggested local file |
| --- | --- | --- |
| `parents` | Aai & Baba ❤️ | `public/videos/aai-baba.mp4` |
| `family` | Family Ka Pyaar 💝 | `public/videos/family.mp4` |
| `friends` | Dost Log Ki Bakbak 😄 | `public/videos/friends.mp4` |

Set each entry's `src`, for example `/videos/aai-baba.mp4`, only after adding
Nancy's genuine supplied recording. Optional `poster` and `captions` fields
accept local image and WebVTT paths. Leave sources unset until files exist;
placeholders never request media and never count as watched. No recordings
have been fabricated or downloaded. MP4 with H.264/AAC is a practical delivery
format; keep uncompressed originals outside public/src.

Videos use native controls, inline phone playback and metadata-only preloading.
A chapter stores the open envelope, approximate playback position, ended-video
IDs and earned completion under the existing localStorage key. Opening,
pausing, an error, or backing out does not count as watched. All three native
`ended` events reveal the final message. Replaying deduplicates watched IDs.
Refreshing never autoplays video or background music.

Background music pauses during video playback, and resumes only if it had
been playing and current music preferences still allow playback. Pause, end,
error and leaving the chapter release that pause. Existing Sound controls
provide a user-initiated recovery if the browser blocks music playback.

In development only, expand **Development preview** on the envelope screen
and select **Preview final message**. This previews the final/continuation
screens without saving watched flags or chapter completion. It is excluded
from production builds.

The final Continue leads to a neutral, saved awaiting-surprise screen and
Voyage. The next adventure content is not implemented; no future chapter name
or total chapter count is exposed. The previously planned `yourCare` memory
is still future-only and is not inserted into this chapter.

Palette: matched to Nancy's supplied couple photo — soft teal-blue kurta,
ivory/champagne embroidered waistcoat, and rose-pink garlands. Chapter 4 uses
deeper teal shades for readable surfaces, ivory envelopes and pink seals.
The reference photo is not displayed or added as a game asset.
