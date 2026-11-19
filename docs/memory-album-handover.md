# Archived album handover instructions

Historical reference only: these instructions preceded the approved local-photo
hosting and masonry gallery. Current AGENTS.md and implementation take precedence.
The complete original manifest, including Aai’s descriptions and file mappings,
is preserved byte-for-byte in `scripts/data/memory-album-source.json`. The CSV
contained the same values in the same order and is redundant.

## Original README

ARCHIT MEMORY ALBUM — LOCAL DESIGN PREVIEW

1. Extract the zip.
2. Open index.html in Chrome or Firefox. If your browser blocks file:// image access, run `python -m http.server 8085` inside this folder and visit http://localhost:8085/ .
3. Browse the 62 uniquely selected memories, including English captions from Aai's stories.
4. The preview is NOT integrated with Chapter 4 and DOES NOT access Google Drive, GitHub or YouTube automatically. It is a presentation and data handoff for Codex.
5. The included photos are ORIENTED COPIES FOR THE OFFLINE PREVIEW ONLY; your original photos and Google Drive uploads have not been modified. Some older scans have uncertain orientation: confirm before final release.
6. album-manifest.json and album-manifest.csv contain exact renamed file mappings plus suggested sequence and event descriptions.
7. CODEX_INTEGRATION_PROMPT.txt contains a scoped implementation prompt. GitHub Pages deploy/merge remains untouched.

Privacy: anyone who can access the publicly linked images may be able to view or reshare these personal family photographs.

SHARING UPDATE (17 NOV 2026): Nancy made the main Google Drive folder "Anyone with the link — Viewer". Google metadata confirms that permission on the main folder and one sampled photo from each of the two photo folders. Actual signed-out web image loading / GitHub Pages embedding has not been validated. Codex must run the image spike before live integration.

## Original integration prompt

TASK: Integrate the approved memory album into Chapter 4 of Nancy's existing birthday adventure (not a new chapter). Do not touch Chapters 1–3 or rewrite Chapter 2. Website: nancybenjwal/archits-birthday-treasure. The existing GitHub Pages deployment auto-runs on merges to main, so DO NOT commit, push, merge or deploy without Nancy's approval.

SOURCE ARTIFACTS: album-manifest.json (62 uniquely selected photos, English captions, rough childhood-to-adulthood presentation order) and album-manifest.csv, plus index.html as a stand-alone OFFLINE VISUAL PROTOTYPE. The prototype photos/ directory is for local preview only. Important: the 62 photos are already in Google Drive, not meant to be copied into the GitHub repository. Drive folder: https://drive.google.com/drive/folders/1N7sgWIIhIEkh__J_-fJ5XOQsztGwvAWE . Original uploaded photos are categorised by filename. The JSON has sourceFolder/fileName and VERIFIED individual driveFileId values for all 62 photos, obtained from the connected Google Drive folder listing. IDs are not public image URLs. Do NOT invent/directly assume a working image endpoint. File IDs only prove authenticated connector access.

PHASE 1: Inspect the actual project code, package scripts, AGENTS.md, current ChapterFour.tsx, the real video completion and saved-progress logic. Do not assume the static prototype can be dropped in as-is. Create a birthday-consistent, warm navy/parchment/gold interactive memory album shown AFTER Aai & Baba's envelope opens and BEFORE their existing YouTube video. Other Chapter 4 categories/videos and final eyes-closed conclusion stay unchanged. Use the validated 62-photo manifest; each photograph is shown only once, no repeated collage pages. Group into the five loose life stages shown in the manifest, with easy previous/next, keyboard and swipe support, optional section jump and a clearly visible route to Aai & Baba's VIDEO at any time. This is an emotional pause, not a new puzzle: do not demand 62 clicks before video. Preserve existing watched-video gating: album taps do NOT count as YouTube video completions. Keep all saved chapter data, existing test and production host logic.

PHASE 2: Google Drive support is the risky part, so TEST BEFORE integration. Verify the user-shared Drive folder and individual photo access without logging into the user's Google account (incognito browser). A folder-view link is NOT itself an image URL. The individual file IDs have been obtained and matched by filename in album-manifest.json. Attempt a 2–3-photo embed spike, including portrait and landscape, from the GitHub Pages static preview origin, with network/error inspection and cache reload. Test loading when signed out. Drive thumbnail links may be unreliable or short-lived; DO NOT invent or claim success and DO NOT use a broken source in the final UI. Nancy changed the main Drive folder to "Anyone with the link — Viewer" on 17 November 2026. Google metadata confirms the public-reader permission for the main folder and two sampled individual photos (one in each subfolder). This does not verify that an anonymous browser can render all images. If unauthenticated image access or direct embedding is blocked, STOP at the photo-URL mapping step, report the minimal user action needed and show the functional album with local test placeholders only in the test environment. Never quietly switch providers, publish photos to GitHub or add a server.

PHASE 3: Display responsive original-aspect photos with no cropping of faces. Some old photographs were uploaded sideways; orientation hints are in album-manifest.json (orientation values). Use browser/CSS rotation or user-approved corrected hosted copies rather than silently modifying Drive originals. Photos should lazy-load and preload only adjacent photos. Avoid rendering 62 full-size <img> elements at once. If one image fails, show a friendly placeholder and allow navigation. Use natural simple ENGLISH story captions from the manifest; do not invent dates, locations, or family relationships. For photos without known events show only their titles or a neutral 'A memory from the family album'. Preserve a short optional YouTube video https://youtu.be/RyV7dOD0bqw associated with M22; don't automatically count it as the Aai & Baba chapter message, and make its playback optional.

PHASE 4: Keep the core story on 1366×768 desktop without forced page scroll; mobile may scroll vertically, no horizontal overflow. Check image accessibility, focus, keyboard, and touch targets. Verify original Aai & Baba's video plays and records completion naturally; other envelopes and videos work; Chapter 4 restart/revisit/refresh work; Pages base path build works via npm run build:pages. Focused tests only, no unrelated lint mass-fix. Report verified vs unverified. No automatic push/commit.

When ready, tell Nancy how many photos were actually linked to Drive, how many show placeholder because IDs/accessibility are missing, and a screenshot/local preview of the complete album before integration/deployment.

VERIFIED AS OF 17 NOV 2026: Connected Google Drive returned 31 story photos and 31 undated photos, matching all entries in the manifest. This verifies file presence and ID, NOT browser-facing image access. After the owner changed sharing, the main folder and two sampled photos have role=reader for type=anyone. Anonymous inline image loading remains UNVERIFIED; perform the requested signed-out browser spike before integrating. Do not change further sharing permissions. Do not put Google OAuth credentials in the frontend.
