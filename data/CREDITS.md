# Third-party sources used for baked art

- MakeHuman base mesh and morph targets (makehumancommunity/makehuman on GitHub), assets released as CC0 1.0 (LICENSE.ASSETS.md read). Used offline as the starting shape for the five invented portraits in `data_faces.js`. No MakeHuman code or skin photographs are used.
- `sunrise.exr` from `@pmndrs/assets` (npm), CC0 1.0 (LICENSE read). Used offline as reflected light when rendering the interface hardware in `data_ui.js`.
- Overpass (SIL Open Font License) is drawn into the overhead title sign picture and, with B612 (SIL Open Font License), is loaded from Google Fonts.

The radar echoes in `data_radar.js` and all other interface art are original.

## Maps
The four maps in `src/13_madeup.js` are made up for this game. No map data from OpenStreetMap is included yet.
If you add real maps with `tools/osm/convert.py`, the files `data/data_map_*.js` hold data © OpenStreetMap contributors, available under the Open Database License (https://www.openstreetmap.org/copyright). The game then shows this credit on the radar and the pause screen.
