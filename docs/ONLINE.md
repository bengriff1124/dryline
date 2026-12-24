# Next job: accounts, online careers and top scores

What the owner asked for: a public link anybody can open, people log in and run their own career, and every player can see the top scores.

## Where things stand
- `src/49_family.js` has players, separate saves, a scoreboard and syncing. It is written against `claude.use('db')`, which exists only inside claude.ai. On the public site it falls back to this device alone.
- A save is the `SAVE` object as JSON (a few KB). `Family.push`, `login` and `connect` are the only places that touch the network.

## Plan
1. Choose a service with accounts, a database and per-row access rules (Supabase or Firebase; compare current free limits first). The owner creates the account and project. Only its public client key goes in the repo; never a secret or service key.
2. Put the network part of `49_family.js` behind one small interface: `signIn, signOut, me, loadSave, putSave, postScore, topScores`. Keep the claude.ai version as one implementation and this device alone as another.
3. Tables: `profiles` (id, nickname), `saves` (owner only, read and write), `scores` (player, day, hype, star power, date). Everybody may read scores; nobody may write another player's row. Test the rules by trying to break them with a second account.
4. Never handle passwords in the game: use the service's own sign-in (an email link or a Google button). Guest play must keep working, and a guest's career moves into the account at first sign-in.
5. Scores come from the player's browser, so they can be faked. Limits per day and per show, a rate limit, and a way for the owner to delete a row are the minimum.
6. Top scores: this week, all time, each day, career star power, and a family or class group joined with a code. Show it on the title, the career home and the end screen.

## Before strangers can sign up
- Children will play. Collecting an email or other personal data from under-13s brings legal duties (COPPA in the US, and student-data rules if schools use it). Safest: adults hold the accounts, children are nicknames under them, and nothing personal is public. The owner should decide this with somebody who knows the rules before any school use.
- Nicknames are public: filter bad words and allow reporting. Add a short privacy note and a way to delete an account.

## Also open
- The 3D picture was dropped by the owner's phone (Galaxy S25 Ultra, Claude app) on Dec 24. `11_boot.js` and `49_pace.js` now start light and recover; not yet confirmed on the phone. The pause menu shows the graphics chip and level in small print.
- Real maps: `tools/osm/README.md`.

## Private repository
The owner may sell the game, so this repository stays private. GitHub Pages needs a public one on the free plan, so the site goes on another host.
