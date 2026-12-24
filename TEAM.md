# Working together on Dryline (Dec 23 build)

Five features are being built at the same time, each in its own git worktree and branch under `/home/claude/w/<name>`. The lead merges them. Read `CLAUDE.md` first (ground rules, map of the code, tests), then this file.

## Who is playing
A dad and his sons (one is 9), on phones and a laptop. Funny, warm, exciting. Easy first: a new player who ignores your feature must still have a good chase. Reading level about age 10 on screen, but nothing dumbed down or wrong.

## Rules
- All names, people, brands and art are original. No real streamers, chasers, companies, products or characters. No emoji. Sentence case. Short plain sentences. No made-up words like "leverage" or marketing talk. Dot Pruitt says "honey" now and then.
- Nobody gets hurt. Cars get tossed and dusted off, houses are empty barns and sheds. The game never says that driving into a tornado is safe in real life.
- Put your feature in your own new `src/NN_*.js` file (one or two), with its CSS and HTML added by `Mods.html(...)`. Touch other files only with small, single-purpose edits, and list those edits in your report. Files join in name order into ONE script scope: wrap private things in `const X=(()=>{...})()` and pick unusual top-level names. `const`s from later files are fine inside functions that run later.
- Plug in through `Mods.add({...})` (src/41_mods.js). Hooks:
  - `init()` once, after the page is wired (`tap(id,fn)` exists). `begin(day)` a chase starts (world, storms and rig are ready). `finish()` before scores are saved. `ended(stars)` after the end screen shows.
  - `step(d)` every frame of game time while a chase runs. `tick(dt)` every frame, any mode. `hud(dt)` only while driving.
  - `cam(dt,portrait)` return true if you placed the camera for this mode. `key(k,event,mode)` return true if you used the key. `Mods.slow={...Mods.slow,mymode:.3}` sets game speed in a new `G.mode`.
  - `storm(kind,s)` kind: spawn, down, lift. `deliver(o)` a photo or clip is about to be shown: `o.e` is the reading from `readFrame` (missing if nothing was in frame), `o.n` stars, `o.pts`, `o.tags`, `o.line`, `o.clip`; set `o.extra` to HTML shown under the chips.
  - `pick(day)` a day was tapped: return true to show your own screen first, then call `begin(day)` yourself.
  - `radar(ctx,pt,big,u,N)` draw on the radar: `[a,b]=pt(x,z)`, `u` is the unit size, `N` the canvas size, `big` the full radar.
  - Career: `pay(add,s)` call `add('Line',dollars)`. `hub(s)` and `shop(s)` after those screens are drawn. `buy(kind,i)` return true if yours. `Career.on`, `Career.s` (saved), `lv(gearId)`.
- Screens: a `<section id="x" class="scr">`, `show('x')`, set `G.mode`. Buttons use the classes `go` (yellow), `alt` (white), `sign` (green highway sign). Look at `#garage` and `#shop` for the style. Touch targets at least 44 px. Must fit 320x568, 390x844, 844x390 and 1280x720 without overlapping the existing HUD.
- Saved data goes in your own key of `SAVE` (for example `SAVE.guide`), read with defaults so old saves work. Never rename existing keys.
- Roads: only use `roadAt, rx, rz, cross, isHi, hw, hgt`. Another agent is replacing what is behind them with real map data, so never assume a perfect grid, that every road exists, or use `wv`.
- Speed: the game runs on phones. No allocation storms per frame, no new full-screen passes, few draw calls (merge or instance), nothing over about 1 ms of script a frame. Respect `Q.tier` and `calm` (reduced motion).
- `radio(who,text,{d})` makes someone other than Dot talk; `say(text)` is Dot. Do not flood: at most one unprompted line every 12 seconds or so from your feature, and only when it is useful or funny.

## Contracts between features
- `Pack` (branch pack, src/44_pack.js): vehicles with a driver on the road. `Pack.add({name,kind:'rival'|'crew',veh:'suv'|'pickup'|'sedan'|'van',col:'#hex',skill:0..1,x,z})` returns `{name,kind,x,z,yaw,sp,goal,state,park,remove()}`. Set `goal` to a storm index 0-2, `'player'` (follow you), or `null` (choose by itself). `state` is 'driving','parked','stuck'. `Pack.list` is every active one. Others must check `typeof Pack!=='undefined'`.
- `Crew` (branch crew, src/45_crew.js): the hired people. `Crew.list()` -> `[{id,name,skill,mood,...}]`. Provides `radio.show` and `Crew.ask({who,text,options:[[label,fn],...],seconds,fallback})`, a two or three button choice shown while driving without stopping the car. Others may use `Crew.ask` if it exists.
- `Learn` (branch weather, src/43_learn.js): `Learn.note(key)` marks a field guide entry as found and shows its card once. Keys are its own; others check it exists.
- `Field` (branch gear, src/47_field.js): drones, probes and other advanced gear, one "Gear" button in the drive HUD, its own shop section. `Field.wind(x,y,z)` -> `{x,y,z}` wind in m/s around the storms, usable by others.
- `window.dryline`: add your module there for tests with `Mods.add({init(){dryline.Pack=Pack}})` (it exists by then only if you delay; use `setTimeout(...,0)`).

## Testing on this machine (2 CPU cores, no GPU, five agents at once)
- `bash tools/build.sh` after each change (it syntax-checks). Then `tools/shot.py` with one or two scenes at `--dpr 1`, sizes near `--w 844 --h 390`, for looking; `tools/play.py bot` only at your milestones (it takes minutes). Use your own folder `/tmp/<name>/` for all output. Add scenes to `tools/shot.py` only as small additions; prefer `--js 'd=...'` or your own `tools/<name>_test.py`.
- Look at your pictures with Read. Judge them honestly against the existing art, which is near-realistic.
- Logic (economy, AI, wind) can be tested without drawing by stepping `dryline.step(dt)` and never calling `render()`; do that as much as possible.
- The shell reaches only package registries and maybe GitHub. A refused site is a setting, not something to get around.
- Commit to your branch at every working milestone (at least every 20 to 30 minutes of work), so nothing is lost if you are cut off. Do not push, publish or message anyone but the lead.

## Report (your final message, under 350 words)
What works, edits outside your files, what you tested and the results, what you could not check, known problems, ideas you left out.
