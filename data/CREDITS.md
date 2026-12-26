# Third-party sources used for baked art

- MakeHuman base mesh and morph targets (makehumancommunity/makehuman on GitHub), assets released as CC0 1.0 (LICENSE.ASSETS.md read). Used offline as the starting shape for the five invented portraits in `data_faces.js`, and with its skeleton and weights for the six invented people in `data_folk.js` (clothes, hair and poses are made by `tools/art/folk.py`). No MakeHuman code or skin photographs are used.
- `sunrise.exr` from `@pmndrs/assets` (npm), CC0 1.0 (LICENSE read). Used offline as reflected light when rendering the interface hardware in `data_ui.js`.
- Overpass (SIL Open Font License) is drawn into the overhead title sign picture and, with B612 (SIL Open Font License), is loaded from Google Fonts.

The radar echoes in `data_radar.js`, the cattle in `data_cattle.js` (`tools/art/cattle.py`) and all other interface art are original.

## Maps
- Roads, water, railways and towns around the 31 real towns (`data/maps/*.js`): © OpenStreetMap contributors, Overture Maps Foundation. Taken from the Overture Maps release 2026-12-16.0 (themes transportation, base and divisions) by `tools/osm/overture.py`, under the Open Database License (https://www.openstreetmap.org/copyright, https://docs.overturemaps.org/attribution/). The files are under the same licence: whoever gets the game may use them and must keep the credit. The game shows it on the big radar and the pause screen while such a map is in use.
- State lines, rivers and lakes on the weather map (`data/data_usmap.js`): Natural Earth, public domain (https://www.naturalearthdata.com/about/terms-of-use/). Made by `tools/usmap/make.py`.
- The eight maps in `src/13_madeup.js` are made up for this game. They are the fallback when a road file cannot be loaded.
- The facts about the towns in `data/places.json` were written for this game.
