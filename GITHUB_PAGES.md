# GitHub Pages

Target: https://nancybenjwal.github.io/archits-birthday-treasure/

Run `npm ci` with Node 24 (npm 11), then `npm run build:pages`.
Publish **only `dist/client/`**, which includes the prerendered `index.html`,
JavaScript, styles, images and audio. `dist/server/` is a build-time helper,
not a production backend. The existing `npm run build` remains the Lovable build.

All chapter navigation uses client state at the same URL, so direct loading and
refreshing the Pages entry need no server rewrites or separate chapter HTML.
Public assets and router navigation respect `/archits-birthday-treasure/`.
If the repository name changes, update that base in `vite.config.ts`.

After reviewing and pushing these changes, select **Settings → Pages → Source:
GitHub Actions**. Every push to `main` builds and deploys the website automatically.
You can also run **Deploy birthday adventure to GitHub Pages** manually from
the Actions tab. Pushes to other branches do not deploy.

Saved progress stays in localStorage under the existing key. Localhost/Lovable
saves are not transferred to the different GitHub Pages origin. YouTube and
Google Fonts still need internet access; embedding/autoplay permissions remain
browser/YouTube controlled. Video IDs remain in `src/game/chapterFourVideos.ts`.
