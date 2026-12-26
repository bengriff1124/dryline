# Real maps for Dryline

The 31 towns on the weather map (`data/places.json`) have real roads already, in `data/maps/<town>.js`.

## Add or change a town
1. Add a line to `data/places.json`: a short id, the name, the state, latitude and longitude, `land` (0 to 7, the look in `DAYS` in `src/10_core.js`) and one true sentence. The town must have a mile grid of roads around it.
2. `pip install pyarrow requests pillow`
3. `python3 tools/osm/overture.py fetch FOLDER` downloads what lies around the towns, about 100 MB.
4. `python3 tools/osm/overture.py make FOLDER [town ...]` writes the maps, and pictures to look at.
5. `bash tools/build.sh`, then `python3 tools/maps_test.py TOWN` drives the new map without drawing.

The rest of this page is about replacing one of the invented maps by hand. They are only used when a road file cannot be loaded.

## By hand, from an OpenStreetMap export
It takes about five minutes a map and needs a web browser and Python 3.

## The four areas
Each box is about 20 by 20 miles. The site's limits are 0.25 square degrees and 50,000 points for one export; these boxes are 0.10 to 0.12 square degrees.

| Day | Area | North (top) | West (left) | East (right) | South (bottom) | Name to use |
|---|---|---|---|---|---|---|
| 1 | Smoky Hills, Kansas: around Lincoln | 39.19 | -98.44 | -98.06 | 38.90 | smoky |
| 2 | Caprock, Texas Panhandle: around Silverton | 34.54 | -101.55 | -101.20 | 34.25 | caprock |
| 3 | Sandhills, Nebraska: around Atkinson and Stuart | 42.69 | -99.25 | -98.86 | 42.40 | sandhills |
| 4 | Cross Timbers, Oklahoma: around Cushing and Yale | 36.22 | -97.02 | -96.66 | 35.93 | timbers |

These were picked because they have a mile grid of roads, a couple of highways and small towns. Nobody has converted them yet, so look at the report and move a box if it is dull.

## Steps
1. Open https://www.openstreetmap.org and press **Export** at the top.
2. Press **Manually select a different area**. Type the four numbers from the table into the four boxes: top, left, right, bottom.
3. Press the blue **Export** button. Your browser saves a file called `map.osm`.
4. Rename it, for example to `smoky.osm`, and put it anywhere you like.
5. In the game's folder run, for day 1:
   ```
   python3 tools/osm/convert.py smoky --day 1 ~/Downloads/smoky.osm --picture smoky.png
   bash tools/build.sh
   ```
   The other days are the same with their own name and number: `caprock --day 2`, `sandhills --day 3`, `timbers --day 4`.
6. Read what it prints, look at the picture, and play that day.

**If the site says you asked for too many nodes,** export the box in two halves and give both files. For day 1 the halves meet at 39.045, so export 39.19 to 39.045, then 39.045 to 38.90:
```
python3 tools/osm/convert.py smoky --day 1 smoky-north.osm smoky-south.osm
```
Do the halves in the same way for the others: day 2 at 34.395, day 3 at 42.545, day 4 at 36.075.

To go back to the made-up map, delete `data/data_map_smoky.js` and build again.

## What happens to the map
- One mile on the ground becomes 420 metres in the game, so a chase crosses several towns' worth of country. Beyond its edge the map repeats.
- Kept: which section roads exist, their class (highway, paved, gravel, dirt), names and numbers, and bends up to a third of a mile off the section line. Creeks, lakes, railways, woods, grassland, tree rows and towns keep their real places.
- Changed: a highway that cuts across the sections is drawn as steps along them. A sharp jog becomes a gentle bend. A highway with ramps becomes an ordinary one with crossings. Half-mile roads, driveways and town streets are left out. The report says how many miles of each kind fitted.
- Not in the data: hills and the houses. The ground's height, the crops and the buildings in a town are still made up.
- An area needs a mile grid. Mountains, river bluffs and cities do not work; the report warns you.

Other files it reads: Overpass JSON (add `--bbox WEST,SOUTH,EAST,NORTH`) and `.osm.pbf` (`pip install osmium` first).

## The credit
Map data © OpenStreetMap contributors, under the Open Database License. The game shows this by itself on the big radar and on the pause screen, with a link to https://www.openstreetmap.org/copyright, as soon as a real map is in use. Do not remove it. The `data_map_*.js` files made here are under the same licence: whoever gets the game may use them, and must keep the credit.

## Checking the converter
`python3 tools/osm/test_convert.py` runs it on the made-up files in `fixtures/`, which are not real places. `python3 tools/maps_test.py 0` then drives the map of day 1 without drawing.
