# Dryline
An original 3D storm-chasing driving game for phones and laptops. Pick a chaser, race to the storm, get the shot. Everybody in it is made up. In real life, drive away from tornadoes.

## Install it on a phone
Dryline is a web page that installs like an app: https://bengriff1124.github.io/dryline/

**Android:** open the link in Chrome, tap the three dots, then "Add to Home screen" or "Install app".

**iPhone or iPad:** open the link in Safari, tap Share (it may be behind the three dots), then "Add to Home Screen". Leave "Open as Web App" on if you see it.

- Open it once with a connection and wait for the menu. After the download finishes in the background (about 6 MB), it also works offline.
- Updates arrive by themselves the next time it opens with a connection.
- Progress stays on the device. To move it, for example from Safari to the installed app on an iPhone, open "Log in" (or your player name) on the title screen and use "Copy my progress", then paste it on the other side. Keep a copy as a backup: deleting the app or clearing site data can erase progress.

## Work on it
- Build: `bash tools/build.sh` (needs Python 3 and Node), then serve `dist/`.
- Public site: `bash tools/site.sh` makes `_site/`. A push to `main` puts it on GitHub Pages.
- Working on it with Claude Code: start with `CLAUDE.md`, then `docs/ONLINE.md` for what comes next.
