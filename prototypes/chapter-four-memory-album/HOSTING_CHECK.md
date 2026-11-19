# Anonymous photo hosting check — 17 November 2026

**Decision: do not integrate Drive image endpoints into Chapter 4 yet.**

A fresh Chrome profile had no Drive/Google account cookies. No account was
signed in. Three supplied photos were tested: M14 (baby with Aai), M26a (airport
sendoff), and U09 (family/travel collage). The successful responses included
both portrait (899×1599) and landscape (1200×900) images.

| Browser test | Rendered samples |
|---|---:|
| Drive thumbnail endpoint, local static origin under `/archits-birthday-treasure/` | 3 / 3 |
| Same thumbnail endpoint, cache disabled and page reloaded | 2 / 3 |
| Direct googleusercontent endpoint, local origin | 1 / 3 |
| Drive `uc?export=view` endpoint, local origin | 0 / 3 |
| Thumbnail endpoint embedded from the existing published Pages origin | 0 / 3 |

Chrome reported image errors and `net::ERR_BLOCKED_BY_ORB` during the spike.
Some network responses advertised JPEG/HTTP 200, which was insufficient to
prove successful browser decoding. Render success was measured with the image
load event plus nonzero natural dimensions, not HTTP status alone. The exact
upstream cause of the inconsistent results is not established.

The shared Drive folder itself opened anonymously and displayed both photo
subfolders plus a Sign in link. Public folder browsing therefore works, but
reliable cross-origin embedding has **not** been demonstrated. Only three
photos were probed; this is not a claim that all 62 files are inaccessible.

All 62 entries have unique IDs in the supplied manifest. Zero image URLs are
approved for the game; the local preview deliberately uses 62 placeholders.
No further sharing changes, OAuth credentials, provider substitutions or
backend services were introduced. No photographs were saved in the repository.

The existing chapter, its three video sections, ending, saved progress and
navigation remain unchanged. A reliable anonymous direct-image URL mapping is
the remaining prerequisite for integration.
