# Dryline

Dryline is an original 3D arcade storm-chasing racer that runs in a web page: WebGL2, three.js r160 (UMD global `THREE`), plain scripts, no bundler. The player picks one of four invented chasers, drives to storms with live radar, and sends photos and video clips to an invented livestream host, Dot Pruitt, who pays in "hype".

Played on a phone (touch) and on a laptop (keyboard). Both matter equally.

## Ground rules
- Everything is original. No real people, brands, real vehicle models, or characters from films, shows or other games. The host and chasers replaced real people on purpose, so do not swap real names back in.
- It has to stay easy to play: the rig follows the road by itself, turns are assisted, there is no game over.
- Third-party assets must be CC0 or an open licence, with the licence read and the source added to `data/CREDITS.md`.
- Text on screen is in sentence case, short and plain. No emoji.

## Run it
```
bash tools/build.sh                      # src/ + data/ -> dist/ (index.html and data_*.js)
python3 -m http.server -d dist 8000      # then open http://localhost:8000
```
The page loads three.js from jsDelivr and two fonts from Google Fonts, so it needs a connection.

## Check it
Needs Python with `playwright` and `pillow`, and Google Chrome. Both scripts have the Chrome path hard-coded as `/usr/bin/google-chrome`; on a Mac change it to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. They force a software GPU; on a machine with a real one, remove the `--use-angle=swiftshader` flags.
```
python3 tools/shot.py shots/x.png near:0:1 cam:1:4     # scene screenshots, -h lists the scenes
python3 tools/play.py bot                              # an automatic player drives all four days
python3 tools/play.py taps                             # every screen by touch at four sizes, then by keyboard
python3 tools/handling.py dist tools/three.min.js      # how often a clumsy player leaves the road, per rig
```
`window.dryline` exposes the game for debugging. Setting `window.dryStop=true` before load stops the frame loop, so scenes can be stepped with `dryline.step(dt)` and `dryline.render()`.

## Where things are
`src/` files are joined in name order into one page and share one script scope, so avoid top-level name clashes.

| File | What it holds |
|---|---|
| 00_page.html | markup, CSS, HUD |
| 10_core.js | road and terrain maths, chase days, shared uniforms `U`, shader library `COMMON`, `mat()`, `world()` |
| 12_light.js | `LOOK` (sky colours) and `LENS` (sun, exposure, film grade) per day, shadows, `Post` HDR pipeline |
| 14_sky.js, 24_stormfx.js | sky dome; ray-marched supercell, tornado, debris and rain |
| 16_land.js, 20_props.js | ground, roads, crops; farms, trees, poles, turbines |
| 22_rigs.js | player rigs and traffic (models in data/data_rigs.js, made by tools/rigs/) |
| 26_weather.js, 28_storms.js | lightning, rain, hail, dust; storm life cycle |
| 30_people.js | crew stats, host lines, requests (portraits in data/data_faces.js, made by tools/art/) |
| 40_game.js | sound, driving physics, traffic, the guide route |
| 42_radar.js | radar drawing |
| 46_media.js | photo and video scoring, cooldowns, clips |
| 48_career.js | career mode: money, gear, hires, rivals, sponsors, contracts, hub and shop screens |
| 50_play.js | cameras, photo flow, HUD updates, screens, input, frame loop |

`BRIEF.md` is the visual brief, with the render order, helper functions and performance budgets.

## How the main systems work
- **Handling** (`steer`, `stepCar` in 40_game.js): turning is limited by tyre grip (`gripOf`). In a lane, the wheel shifts you across the road and the edges push back; holding it hard for about a second really leaves the road. Holding the wheel near a crossing queues an assisted turn (`k.tn`) that brakes, turns and lines up. The drift brake (`brakeDown`, Space or the Drift button) slides or brakes while held, parks on a double tap with the wheel straight (`P0.park`), and one tap drives on. `off` in `CREW` is the speed kept in fields.
- **Scoring** (46_media.js): points = quality of the picture x how different it is from what was already sent (`likeness`) + bonuses for what is in it (double tornado, touchdown, lightning, landmarks, firsts). Repeats of a bonus fade fast. A photo locks the camera for 7 seconds and a clip locks video for 15.
- **Career** (48_career.js): star power = hype / 100 + money earned / 10. It sets the contract with Dot, opens places, and ranks the player against invented paid streamers with fixed ceilings. `geared()` applies upgrades to the chaser, `paycheck()` pays at the end of a show. Saved as `career` inside `dryline.v1`; browser only. Single chase never uses gear. `tools/career.py` simulates three skill levels and walks the screens.
- **Rare moments** (`readFrame`): tornado coming down, touchdown, tornado with lightning, tornado with a rainbow (`rainbowIn`), twins.
- **Quality**: `Q.tier` 2, 1, 0. Auto lowers it when frames run slow. The pause menu can pin it.

## Known gaps, roughly in order of value
1. Never measured on a real GPU or phone. Profile first on a laptop and a mid-range phone, at each tier. The cloud ray march, shadows and plants are the likely costs.
2. Sound was never listened to. All of it is synthesised in `Snd`.
3. A clip is replayed in the game as still frames at about 5 per second. It is not a real video file and cannot be saved or shared.
4. All storms share one base shape. The night wedge is mostly a silhouette between lightning flashes.
5. Reflections on the rigs show the sky but not the storm itself.
6. Handling, from `tools/handling.py`: a clumsy simulated player is off the road 4% of the time in Mudcat and Skillet, 14% in Hopper and 11% in Kingfisher. The first version was 36 to 49%. Hopper still runs wide at the exit of fast gravel corners.
7. Balance (`goal` in `DAYS`) comes from an automatic player, not people.
8. Two tornadoes in one frame depends on two storms lining up. A twin tornado from one storm would make it a planned moment.

## Garage, storms and camera aim (Dec 23)
- `src/49_garage.js`: the garage screen (`GARAGE` lists every option), `setLook`, `garageCam`. Looks are saved per rig in `SAVE.looks[id]`, are free, and never change stats. `RigKit.dress` in `22_rigs.js` applies them: paint uniforms, patterns 5-12 in `LIVERY`, rim recolor, plate and lettering redraw, bolt-on parts (`parts`), underglow. Options named "Factory" fall back to `stock(id)`.
- `layout(n)` in `28_storms.js` rolls a new sky every chase. Each storm has its own heading (`vx`,`vz`, within 24 degrees of `SVA`, because the anvil and rain are drawn to lean that way), speed `v`, lifetime and number of cycles. `stepSky` forces a tornado after a long dry spell. `storms[0]` always exists; tests rely on it.
- `place(day, way)`: way 0-3 = start heading east, west, north, south. Menus use 0.
- Viewfinder: dragging, two fingers sliding together and trackpad swipes only aim. Zoom needs a clear pinch, the lens ring, a mouse wheel, or + and -.
- Test a look: `tools/shot.py out.png "gar:<url-encoded look object>:<tab>"`.

## Field gear (Dec 23)
- `src/47_field.js`: `Field.wind(x,y,z)` (vortex, inflow, rain outflow, in m/s), the Gear button and tray, pods, balloon, hail kit, barn survey, roof camera, lightning trigger, and the "Field gear" shop section (`ITEMS`: prices and the star power that opens each). Saved in `SAVE.field`. Single chase lends a Sparrow.
- `src/47b_drone.js`: `G.mode` 'fly'. The drone can push back up to `air` m/s against the wind; more than that and it is carried off. `KIND` holds the tuning. While it flies, `Media.eye` is where pictures are taken from, so `readFrame` measures from the drone. The `frame` hook adds the air-only bonuses.
- "Drone rules" follow 14 CFR 107 in simple words: 400 ft, in sight, 3 miles visibility, not over people or moving cars, give way to aircraft. Barn survey numbers are the EF scale's degrees of damage for small barns.
- `world()` materials do not show on an `InstancedMesh`; use separate meshes or a basic material.
- Test: `tools/field_test.py [seed]`. Money: `tools/career.py` compares careers with and without field gear (keep it within 15%).

## Ideas waiting for a decision
Real maps from OpenStreetMap (needs an .osm export or network access, and an on-screen credit), rival chasers on the road, crew hires with a voice, weather lessons, drones and probes.
