# Dryline

Dryline is an original 3D arcade storm-chasing racer that runs in a web page: WebGL2, three.js r160 (UMD global `THREE`), plain scripts, no bundler. The player picks one of four invented chasers, drives to storms with live radar, and sends photos and video clips to an invented livestream host, Dot Pruitt, who pays in "hype".

Played on a phone (touch) and on a laptop (keyboard). Both matter equally.

## Ground rules
- Everything is original. No real people, brands, real vehicle models, or characters from films, shows or other games. The host and chasers replaced real people on purpose, so do not swap real names back in.
- It has to stay easy to play: the rig follows the road by itself, turns are assisted, there is no game over.
- Third-party assets must be CC0 or an open licence, with the licence read and the source added to `data/CREDITS.md`.
- Text on screen is in sentence case, short and plain. No emoji.

## Every change that a player can notice
1. Add a version on top of `VERSIONS` in `src/48_howto.js`: number, date, title, and what changed in a player's words. While a version is not live yet, add lines to it instead of making another.
2. Correct the matching part of `HOWTO` in the same file. It is the tutorial the owner asked to keep current.
3. `python3 tools/howto_test.py` fails when the game differs from `origin/main` without a new version. Run it after `git fetch origin main`.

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
python3 tools/phone_test.py [picture folder]           # every screen on 22 phone and tablet sizes both ways up, with notch insets and turning
python3 tools/handling.py dist tools/three.min.js      # how often a clumsy player leaves the road, per rig
python3 tools/maps_test.py [quick] [town ...]           # hands off the wheel, dead ends, lakes and traffic on every map
python3 tools/outlook_test.py                           # the weather map, gas, crew, company
python3 tools/hud_test.py                               # hype, streak and clock on one line at every size, crew picture cards
python3 tools/osm/test_convert.py                      # the OpenStreetMap converter, on made-up files
```
`window.dryline` exposes the game for debugging. Setting `window.dryStop=true` before load stops the frame loop, so scenes can be stepped with `dryline.step(dt)` and `dryline.render()`.

## Where things are
`src/` files are joined in name order into one page and share one script scope, so avoid top-level name clashes.

| File | What it holds |
|---|---|
| 00_page.html | markup, CSS, HUD |
| 11_roads.js, 13_madeup.js | the map of the day: which roads exist, class, names, bends, crossings, the route search, creeks, lakes, rail, towns; the invented maps |
| 10_core.js | road and terrain formulas (`rz`, `rx`, `hgt`, `cross`, `roadAt`, `hw`, `isHi`), chase days, shared uniforms `U`, shader library `COMMON`, `mat()`, `world()` |
| 12_light.js | `LOOK` (sky colours) and `LENS` (sun, exposure, film grade) per day, shadows, `Post` HDR pipeline |
| 14_sky.js, 24_stormfx.js | sky dome; ray-marched supercell, tornado, debris and rain |
| 16_land.js, 20_props.js | ground, roads, crops; farms, trees, poles, turbines |
| 22_rigs.js | player rigs and traffic (models in data/data_rigs.js, made by tools/rigs/) |
| 26_weather.js, 28_storms.js | lightning, rain, hail, dust; storm life cycle |
| 30_people.js | crew stats, host lines, requests (portraits in data/data_faces.js, made by tools/art/) |
| 40_game.js | sound, driving physics, traffic, the guide route |
| 42_radar.js | radar drawing |
| 46_media.js | photo and video scoring, cooldowns, clips |
| 43_outlook.js | the weather map: towns, a day of weather, the pick |
| 48_trip.js | gas, who comes along, TV pay, the company |
| 48_career.js | career mode: money, gear, hires, rivals, sponsors, contracts, hub and shop screens |
| 50_play.js | cameras, photo flow, HUD updates, screens, input, frame loop |

`BRIEF.md` is the visual brief, with the render order, helper functions and performance budgets.

## How the main systems work
- **Handling** (`steer`, `stepCar` in 40_game.js): turning is limited by tyre grip (`gripOf`). In a lane, the wheel shifts you across the road and the edges push back; holding it hard for about a second really leaves the road. Holding the wheel near a crossing queues an assisted turn (`k.tn`) that brakes, turns and lines up. The brake (`brakeDown`, Space or the Brake button) slides or brakes while held. Gears are chosen with the shifter (see Shifter below). `off` in `CREW` is the speed kept in fields.
- **Scoring** (46_media.js): points = quality of the picture x how different it is from what was already sent (`likeness`) + bonuses for what is in it (double tornado, touchdown, lightning, landmarks, firsts). Repeats of a bonus fade fast. A photo locks the camera for 7 seconds and a clip locks video for 15.
- **Career** (48_career.js): star power = hype / 100 + money earned / 10. It sets the contract with Dot and how risky the days get, and ranks the player against invented paid streamers with fixed ceilings. `geared()` applies upgrades to the chaser, `paycheck()` pays at the end of a show. Saved as `career` inside `dryline.v1`; browser only. Single chase never uses gear. `tools/career.py` simulates three skill levels and walks the screens.
- **Rare moments** (`readFrame`): tornado coming down, touchdown, tornado with lightning, tornado with a rainbow (`rainbowIn`), twins.
- **Quality**: `Q.tier` 2, 1, 0. Auto lowers it when frames run slow. The pause menu can pin it.

- **Maps** (11_roads.js): a map is up to 64 by 64 sections of `S`=420 m (one real mile) and repeats. Each stretch between two crossings has a class (0 none, 1 dirt, 2 gravel, 3 paved, 4 highway) and a name; each crossing has a sideways offset and slope per road, up to 140 m. The shaders read the same numbers: `uRd` (3 texel fetches in `cellOf`) and `uFt` (`landAt`: distance to creek, rail and lake, and height added to the ground). Never assume that a road exists: use `Roads.cls(ax,k,t)`, `Roads.exit(i,j,dir)`, `Roads.ahead(road,x,z)`, `Roads.yaw`, `Roads.find` (A* that never enters a dead end), `Roads.gap(x,z)` (metres to water or rails), `Roads.near(list,x,z,R,fn)`. `isHi(k)` and `hw(k)` with a line number alone are vague; pass `(k,ax,t)` or use `roadAt(...).hi` and `.hw`. At a T or a bend the rig turns by itself, toward the guide's side unless the player steers; at a dead end it turns around.
- **Real maps**: every town on the weather map has one in `data/maps/<id>.js`, made by `tools/osm/overture.py` (see `tools/osm/README.md`) and fetched when the town is tapped. The invented maps are the fallback. The OpenStreetMap and Overture credit appears on the big radar and the pause screen.

## Known gaps, roughly in order of value
1. Never measured on a real GPU or phone. Profile first on a laptop and a mid-range phone, at each tier. The cloud ray march, shadows and plants are the likely costs.
2. Sound was never listened to. All of it is synthesised in `Snd`.
3. A clip is replayed in the game as still frames at about 5 per second. It is not a real video file and cannot be saved or shared.
4. All storms share one base shape. The night wedge is mostly a silhouette between lightning flashes.
5. Reflections on the rigs show the sky but not the storm itself.
6. Handling: the owner wants a clumsy simulated player off the road about 10% of the time, because leaving it is fun. `tools/handling.py` runs 3 drives a rig, which is far too few to compare settings (results swing by 10 points); use at least 16 a rig. The road pickup in `steer` (`join`) matters most.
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
- `src/47b_drone.js`: `G.mode` 'fly'. The drone can push back up to `air` m/s against the wind; more than that and it is carried off. `KIND` holds the tuning. While it flies, `Media.eye` is where pictures are taken from, so `readFrame` measures from the drone. The `frame` hook adds the air-only bonuses. A Dandelion never comes home, so its Home button is a kill switch (`kill`, two taps).
- "Drone rules" follow 14 CFR 107 in simple words: 400 ft, in sight, 3 miles visibility, not over people or moving cars, give way to aircraft. Barn survey numbers are the EF scale's degrees of damage for small barns.
- `world()` materials do not show on an `InstancedMesh`; use separate meshes or a basic material.
- Test: `tools/field_test.py [seed]` and `tools/drone_touch_test.py` (thumbs held on the sticks while cards and pauses hide them: a hidden element has no width, so never divide by it). Money: `tools/career.py` compares careers with and without field gear (keep it within 15%).

## The big merge (Dec 24)
Built by separate agents, each in its own files. `TEAM.md` lists the hooks they share (`src/41_mods.js`).
- Roads as data: `11_roads.js` (real ones come from `tools/osm/`). Real maps show an OpenStreetMap credit by themselves.
- `43_learn*.js` lessons, field guide. Sources: `data/WEATHER_SOURCES.md`. Guide photos live under their own storage key, `dryline.guide`.
- `44_pack.js`, `44_rivals.js` cars and rivals. `44_crewtalk.js`, `45_crew.js` crew. `47_field.js`, `47b_drone.js` gear and drones.
- Messages: `say()` and `radio()` feed one queue in `40_game.js` (`stepMsg`): 3 danger, 2 storm news and tips, 1 crew and rivals. Lines expire, the clock stops while the strip is hidden, and a crew question holds the slot.
- Phones: `49_touch.js` (second-finger taps, cruise, swap sides, vibration, tips, interruptions), `49_pace.js` (60 fps cap, quality ladder both ways, context restore), `49_zlayout.js` (final word on how features share the screen; loads last).
- `data_land.js` is fetched after the first frames. Only a missing `data_rigs.js` stops the game.
- The show clock waits for the first Go (at most 25 s). A show that ends early pays its share (`work` in `paycheck`).
- Page edits: the owner sometimes changes the published page directly. Read it before publishing and carry those edits into `src/`.
- Tests: `touch_test.py`, `crew_test.py`, `field_test.py`, `learn_test.py`, `pack_test.py`, `maps_test.py`, `garage_test.py`, `career.py`, `handling.py`, `play.py bot|taps`.

- Tablets (touch, short side 600 px or more): `reach()` in `50_play.js` sets the class `tab` and `--lift`, which raise the driving, drone and camera controls to where thumbs rest when the sides are held. "Controls: low, middle, high" in the pause menu (`SAVE.lift`).

- Steering pad (`steerAt` in `50_play.js`): the middle of the pad on screen is straight on, 7% of its width to each side does nothing, and 28% is full lock. A touch is followed by its own number, so that a missed release cannot leave it stuck. Test: `node tools/steering_test.cjs` and `tools/touch_test.py`.
- Family board and cloud backups: `docs/CLOUD.md`. `SEEOVER` in `50_play.js` is how far the chase view is raised for each rig.

## Not checked anywhere yet
A real phone or graphics chip, sound by ear, iPhone Safari.

## Start here (Dec 24)
The game is moving to its own public site. The next job is in `docs/ONLINE.md`. `tools/site.sh` builds the public site.

## Shaders on phones
Phones refuse a program whose vertex and fragment stages declare the same uniform with different precision (samplers included); desktop and the software GPU let it pass. Run `python3 tools/shader_test.py` after any shader change. This broke the 3D world on a Galaxy S25 Ultra once.

## Offline and installed copies (Dec 24)
`tools/site.sh` puts three.js next to the page and fills in `site/sw.js` (file list and a version made from their contents); `site/install.js` registers it and asks the browser to keep progress. Both exist only on the public site. `Family.pack` and `unpack` move a whole save as text. Phones wake an installed game from memory, so `install.js` looks for a new version each time it comes back, and offers it on the title. A browser lets a new version wait while the old one still has a request open: `install.js` offers a waiting version too, and `sw.js` must never leave a request hanging. Test: `python3 tools/offline_test.py`.

## Shifter (Dec 26)
`src/49_shifter.js` draws the shifter (`#gate`) on top of the steering pad, inside `#wheel`: up is D, right is P, left is R, by flick or tap. It shifts when the finger lifts, through `pickGear` in `40_game.js`, which refuses P and R while the rig is rolling. On touch, Go drives backward in R and Brake only brakes. On a keyboard X still parks, and holding the down arrow still brakes and then backs up. The speedometer only shows speed. The gear button and the crew face fill the corners beside the D arm. Test: `python3 tools/shifter_test.py [shots folder] [size ...]`. In fake touches (CDP), `touchEnd` names the finger that lifted; leaving a finger out of a `touchMove` lifts nothing.

## Driving settings and rig parts (Dec 26)
- `src/49_drivehelp.js`: the panel under Beginner and Advanced. `helpOf()` in `40_game.js` gives `lane` and `pull` (0 off to 3 strong), `turn` and `brake` (0 or 1). Each mode has its own normal (`HELP0`) and its own changes (`SAVE.help[mode]`). Normal in Beginner must drive exactly as before; `steer` reads the strengths as `L` and `P`.
- Units: `SAVE.units` 'km' or miles. Always show speed with `spd(v)` and distance with `mi(d)` (`42_radar.js`), never with a number of your own. Lessons and the EF scale stay in mph.
- `src/48_parts.js` adds to `GEAR`: `t` shop tab (rig, sky, show), `p` star power that opens it, `m` levels, `w` a true line about the real job. Levels 4 and 5 open at `PRO`. `geared()` turns levels into `brk`, `sus`, `awd`, `hold`, `turn` and so on, which `stepCar` reads; a rig without gear has none of them, so always default them.
- Money: about $123,000 of parts beyond the first $19,000. `tools/career.py` shows how long a career takes; reaching Dot's favorite should not get faster by more than a show or two.
- Test: `python3 tools/parts_test.py [picture folder] [play] [393x852 ...]`.

## Towns, trips, company, one set of parts per rig (Dec 26)
- `src/43_outlook.js` is the weather map (mode `days`). It replaced the list of days and the A to D forecast. `Outlook.make(level, day, can)` invents a day in latitude and longitude: a kind from `KINDS` by season (south in April, north by July), a low, a dryline or cold front, a warm front, a lid. `at()` scores any spot; `apply()` turns the picked town into `WX`. `begin(land)` takes the pick through `Outlook.take()`; `begin(0..7)` without a pick still works, on an invented map.
- `data/places.json` holds the towns; `tools/build.sh` puts them into `PLACES`. The first is home. A town has a `land`, 0 to 7, which is an entry of `DAYS` (crops, sun, ground). Two towns can share a land, so caches must depend on `Roads.map`, never on `G.day` alone.
- Risk 0 to 3 (`RISK`, `riskNow()`: slight, enhanced, moderate, high) is what used to be day 1 to 4. `SAVE.best` and the four columns of the family board are by risk. In a career the weather picks the risk, up to the contract's tier; a single chase picks its own.
- `src/48_trip.js`: gas (`GAS` a mile, more for each crew car and piece of field gear), TV pay by distance and by how good the pick was, who stays home (`SAVE.career.stay`). Home costs no gas, so there is always a show. `Trip.payAll` pays a day's wage to everybody who drives once there is a company or a crew: `DRIVER` for the player's rig and `Crew.wage(f)` for each crew member who came (more after a raise). It can never take more than there is. `Firm` is the company: made at the first hire, `SAVE.career.co.n`, painted on the rig by `Sheet.firm` in `22_rigs.js`.
- Parts of the shop's Rig tab (`t:'rig'` in `GEAR`) belong to one rig, `SAVE.career.rigs[rig]`; everything else is shared, `SAVE.career.gear`. Read levels with `lv(id)` or `levelOf(id, rig)`, never from `gear`. Careers from before this gave their rig parts to the rig that was being driven.
- Tests: `tools/outlook_test.py [model|effect|money|screens]`, `tools/maps_test.py [quick] [town ...]`, `tools/career.py` (trips are in its simulation).

## Second garage, fuel tank, helping, warnings, rockets, glider, lost drones (Dec 26)
- `src/48_trip.js`: `SAVE.career.base` is a town id. Gas counts from the closest garage (`base()`), TV pay always from home. `tank` in `GEAR` (one per rig) lets the player drive on to a better town after a poor pick (`onward`, `Outlook.driveOn`); the chase then starts at `Trip.LATE` seconds.
- `src/47b_ruins.js`: a house in a tornado's core becomes a wreck (`Ruins.F.L`, at most 8, `flat` or `torn` by wind speed). `populate()` rebuilds the land while driving, so `Ruins` hides the whole house again each time. It also builds the people (`Ruins.person`).
- `src/47c_rescue.js`: when a tornado lifts, a place that needs help appears as an H on the radar (`KIND`: home, roof, cellar, cows, tree; a wrecked real house comes first). Stopping there freezes the show clock and `sun(s)` gives daylight back. Surveys use `sun` too. Everybody can help; the kit (`aid`) doubles it. **Nobody is ever hurt, and every line says they were in shelter.** `Rescue.demo(kind, metres)` puts one ahead for pictures.
- `src/47e_warn.js`: Dot warns when a storm heads for a town (at most 2 a show) or a farm (1). A picture of that storm is the report and pays once. Without one the sirens still go off in time. Some storms start out aimed at a town, or real maps would hardly ever show this.
- `src/47d_rocket.js`: modes `aimr` and `rocket`. Plain rockets (`rocket`) hit from yellow dots up close and miss about one long shot in ten when the funnel sways; the owner wants that. Guided ones (`grocket`) home in (`steer`), must turn visibly, and never miss, whichever way they are fired. The dots follow the same path (`path`).
- `glider` in `KIND` of `47b_drone.js` never hovers: hands off, it circles the storm.
- In a career a drone that is not on the rig when the show ends, or when the player quits, is gone (`settle`). A drone that crashed can be picked up at the D until then. One-way gear and the drone a single chase lends are not affected.
- Test: `python3 tools/newgear_test.py [picture folder [393x852 ...]]`.

## Team hype (Dec 28)
- `Crew.cheer()` in `45_crew.js` runs at the end of a career show, before scores are saved: each person who came adds a part of the player's own hype to `G.hype` (`UP` is their weight; `upOf(id, level, mood)` in percent). A new team of five adds about 10%, the best one about 31%. `Crew.team` holds the last show for the end screen (`#endT`). It replaced a hidden fixed amount, so careers did not get shorter. No own hype, no team hype.

## Realism (Dec 26)
- `setToday(day, place, risk, doy)` in `10_core.js`: the forecast's date (`doy`, day of the year) and the town's latitude set the sun (`sunAt`, steps of 4 degrees) and the fields (`Fields.season` in `16_land.js`: green, ripe or cut wheat, corn by height). Without a date everything is grown and the sun is that of late May. Never read `DAY[n].k` for what grows: use `Fields.now`.
- `WIND` in `20_props.js`: turbines, windmills, grass and trees agree on a wind from the south-southeast.
- A house is hurt by wind speed (`ROOF`, `WALLS` in `47b_ruins.js`), and `Rescue.list(v)` keeps weak tornadoes from ruining homes.
- Thunder waits on `U.uT` in `Snd.late` and is dropped when the show ends. Never schedule a sound seconds ahead on the audio clock.
- What is true, what is bent on purpose, and the sources: the last two sections of `data/WEATHER_SOURCES.md`.
- Test: `python3 tools/real_test.py [picture folder]`.

## Camera settings, How to play (Dec 26)
- `src/49_camset.js`: the Settings button on the camera (S on a keyboard). `CamSet.get(k)` reads `SAVE.cam`: `trig` lightning trigger (shown only to owners), `light` brightness, `aim` drag and arrow speed, `find` point at the storm, `shake`, `grid`. No `SAVE.cam` must behave exactly as before. The clock waits while the panel is open. The list inside the panel needs `will-change:transform`: without it Chrome covered the picture on an upright phone.
- `src/49_howto.js` draws the How to play page and the versions; the words are in `src/48_howto.js`. Chasers, parts, field gear, towns and risks are read from the game. The button on the title, pause and career screens says so when there is a version the player has not seen (`SAVE.seenV`).
- Tests: `python3 tools/camset_test.py [picture folder]`, `python3 tools/howto_test.py [picture folder]`.

## People and cattle (Dec 26)
- `data/data_folk.js` (made by `tools/art/folk.py`, fetched after the first frames) holds six people: 0 farmer, 1 mother, 2 daughter, 3 and 5 crew, 4 rancher. Each has three poses: standing, and the two ends of a wave or a lift. `Ruins.person(i)` makes one and `Ruins.pose(p,a,b)` blends the poses. Without the file the old simple figures are used. Clothes must stay loose and modest.
- `data/data_cattle.js` (made by `tools/art/cattle.py`) holds a standing and a grazing cow, near and far. The coat takes `PAINT.cow`; pale coats read as sheep.
