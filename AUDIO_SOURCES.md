# Internal audio sources

Both downloaded tracks are listed as CC0 on their OpenGameArt source pages.
Source listings checked on 4 November 2026. No visible attribution panel is
required for these tracks. Keep this document for asset provenance.

| Track | Creator | Source | License | Use |
| --- | --- | --- | --- | --- |
| Emotional Piano | Centurion_of_war | https://opengameart.org/content/emotional-piano-0 | CC0 | Chapter 1 background music |
| Boss Battle 10 [Metal] | nene | https://opengameart.org/content/boss-battle-10-metal | CC0 | Reserved for a future harder challenge |

CC0 reference: https://creativecommons.org/publicdomain/zero/1.0/

## Files and conversion status

- `public/audio/emotional_piano.ogg`: **3,852,336 bytes**, 76.8 seconds; supplied OGG unchanged.
  SHA-256: `98cdf9400acb75b2dc9af999c7722e631b46f5ae525cd8f15b67a9697592afde`.
- `source-audio/boss_battle_10_metal.wav`: **7,527,806 bytes**; full original,
  **42.673605 seconds**, stored locally outside `public` and `src`, ignored by Git
  and absent from the production output.
- `public/audio/battle.mp3`: **not created**. FFmpeg and ffprobe were unavailable;
  no tools were installed and no WAV was renamed to MP3. Conversion remains
  unfinished. When FFmpeg becomes available, run from the project folder:

```sh
ffmpeg -n -i source-audio/boss_battle_10_metal.wav -map 0:a:0 -c:a libmp3lame -b:a 128k public/audio/battle.mp3
ffprobe -v error -show_entries format=duration,size,bit_rate -of json public/audio/battle.mp3
```

Preserve the full duration and record the resulting MP3 size after conversion.
Do not wire the battle track into Chapter 1 or add preload references for it.

Chapter 3 victory uses a five-second excerpt of the existing CC0 Emotional Piano asset through the shared player, respecting mute/volume and restoring its prior position. No new track is downloaded, and the local unconverted battle WAV is not requested or deployed. Chapter 3’s first puzzle uses original local sine-wave notes; the diya puzzle is silent.
