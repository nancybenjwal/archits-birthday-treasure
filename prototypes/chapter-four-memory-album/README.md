> Archived design notes: runnable demo pages/servers were removed during production cleanup.
> The birthday application lives in `src/game/`; paired-route regression verification is
> `node src/test/paired/engine.test.mjs` from the repository root.

# Chapter 4 memory album preview

The approved album is now integrated into Chapter 4 using local photographs.
This independent preview reuses the exact same MemoryAlbum component and data,
without writing the birthday adventure's progress or watched-video flags.

```sh
node node_modules/vite/bin/vite.js --config prototypes/chapter-four-memory-album/vite.config.mjs
```

Open http://127.0.0.1:8086/ with Node 22.12+.

All 62 optimized local photos retain the supplied order, titles and captions.
Previous/Next and keyboard/swipe navigation are available. On the last photo,
Next becomes the parents-video action. M22's optional clip never counts as a birthday
message. Originals remain in ignored source-memories/; no cloud photo host is
used. See ../../MEMORY_ALBUM.md for sizes, mapping, preparation and verification.

HOSTING_CHECK.md records the earlier, superseded Drive-access investigation.
The prototype's HTML/dev configuration remains outside the production route
entry graph; the shared album component and optimized photos are deployed as
part of Chapter 4 only when a future deployment is explicitly approved.

The latest draft uses Aai's voice throughout all 62 captions. The album ends at
photo 62 with the existing parents-video action; no extra note page follows it.
See src/game/memoryAlbumCopy.json and MEMORY_ALBUM_CAPTION_REVIEW.md at the project
root for copy/provenance. The real Chapter 4 saves the currently viewed photo.

## Integrated birthday-game review

```sh
node node_modules/vite/bin/vite.js --config prototypes/chapter-four-memory-album/integrated.config.mjs
```

Open http://127.0.0.1:8088/integrated.html and click Aai & Baba's envelope.
This renders the actual birthday Game, including the album, existing video,
original envelopes, Sound and Voyage. It uses separate storage on port 8088;
prior chapters are unlocked only in this development review origin. Chapter 4
starts unwatched and refresh preserves this review's progress. Nothing changes
in normal-game storage or production unlock rules. No review banner is inserted
into the birthday experience. These HTML/config entries are not production routes.

Current UI: the same component now renders the 62-photo masonry gallery. Scroll
through photos, click to enlarge, and close back to the same position. Only
Aai's supplied event notes appear as captions; no new copy is generated.
The childhood-video tile stays beside M22; the birthday-video action follows
the final photo. The older sequential-navigation descriptions are superseded.

Development cache isolation: the standalone and integrated previews use separate
cacheDir locations under this prototype's ignored node_modules/. They must not
share the main TanStack server's node_modules/.vite cache: doing so removes its
optimized dependencies and can leave port 8080 blank after a preview starts.
