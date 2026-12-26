# Where the weather facts come from

Every teaching line in `src/43_learn_data.js` and `src/43_learn_sky.js` was checked in December 2026 against the pages below. The words and all drawings are our own. "GO" marks a fact used only in the "Go deeper" line.

Two pages could not be opened by the tools used for checking, so nothing rests on them: the SPC tornado FAQ and the NSSL tornado basics page.

## Pages
| Short name | Page |
|---|---|
| JS storms | NOAA JetStream, Types of thunderstorms: https://www.noaa.gov/jetstream/tstrmtypes |
| JS ingredients | https://www.noaa.gov/jetstream/thunderstorms/ingredients-for-thunderstorm |
| JS tornadoes | https://www.noaa.gov/jetstream/thunderstorms/thunderstorm-hazards-tornadoes |
| JS reflectivity | https://www.noaa.gov/jetstream/reflectivity |
| JS velocity | https://www.noaa.gov/jetstream/velocity |
| JS dual-pol | https://www.noaa.gov/jetstream/dual-polarization |
| JS lightning safety | https://www.noaa.gov/jetstream/lightning/lightning-safety |
| JS plus and minus | https://www.noaa.gov/jetstream/lightning/positive-and-negative-side-of-lightning |
| Glossary | NWS Norman, Weather glossary for storm spotters: https://www.weather.gov/oun/spotterglossary |
| Guide supercell 1, 2, You | NWS Spotter's field guide: https://www.weather.gov/spotterguide/supercell1 , /supercell2 , /supercellyou |
| Guide tornado life | https://www.weather.gov/spotterguide/tor_life |
| Guide look-alikes | https://www.weather.gov/spotterguide/tor_fake |
| Guide basics | https://www.weather.gov/spotterguide/tor_basics (EF scale) |
| Guide ingredients | https://www.weather.gov/spotterguide/ingredients |
| Guide safety | https://www.weather.gov/spotterguide/safetyfirst |
| Basic guide | NWS Basic spotters' field guide: https://www.weather.gov/media/grr/brochures/nwsbasicspottersfieldguide.pdf |
| Advanced guide | NWS Advanced spotters' field guide: https://www.weather.gov/media/grr/brochures/advspg.pdf |
| Structure | NWS Louisville, Supercell structure: https://www.weather.gov/media/lmk/soo/Supercell_Structure.pdf |
| Tip sheet | NWS Louisville, Severe weather forecasting tip sheet: https://www.weather.gov/media/lmk/soo/SvrWx_Fcstg_TipSheet.pdf |
| Convection | NWS Baltimore/Washington: https://www.weather.gov/media/lwx/skywarn/Convection.pdf |
| Dictionary | NWS Fort Worth, Storm spotters' dictionary: https://www.weather.gov/media/fwd/skywarn/StormSpottersDictionary.pdf |
| La Crosse clouds, dew point | https://www.weather.gov/arx/clouds , https://www.weather.gov/arx/why_dewpoint_vs_humidity |
| Debris ball | https://www.weather.gov/lmk/nws_radar_dualpol_tordebris |
| Melbourne radar | https://www.weather.gov/mlb/Doppler_Dual_Pol_Weather_Radar |
| NSSL tornado types, detection, FAQ | https://www.nssl.noaa.gov/education/svrwx101/tornadoes/types/ , /detection/ , /faq/ |
| NSSL thunderstorms, hail | https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/ , https://www.nssl.noaa.gov/education/svrwx101/hail/ |
| NSSL lightning, types | https://www.nssl.noaa.gov/education/svrwx101/lightning/ , /types/ |
| Lightning science | https://www.weather.gov/safety/lightning-science-overview |
| Rainbow | NWS Flagstaff: https://www.weather.gov/fgz/Rainbow |
| PSL | NOAA Physical Sciences Laboratory, Convection in thunderstorms: https://psl.noaa.gov/outreach/education/science/convection/Thunder.html |
| Triple point | NWS glossary T: https://www.weather.gov/ggw/GlossaryT |
| Tornado rules | NWS Birmingham: https://www.weather.gov/bmx/sps_torsafetyrules |
| Tornado messages | https://www.weather.gov/wrn/tornado-sm |
| Tornado one-pager | https://www.weather.gov/media/owlie/TornadoSafety-OnePager-2-27-19.pdf |
| Mobile, Boston | https://www.weather.gov/mob/Severe_Tornado , https://www.weather.gov/box/SEVERE_SAFETY |
| Myths | NWS Topeka: https://www.weather.gov/media/top/myths.pdf |
| Flood | NWS Tulsa: https://www.weather.gov/tsa/hydro_tadd |
| Night | https://www.weather.gov/lmk/ref_night |
| Skywarn | https://www.weather.gov/skywarn/ |
| Outlooks | https://www.weather.gov/ilx/swop-springtopics4 , https://www.weather.gov/media/ewx/iwt/SPC_WPC_Differences.pdf |
| EF scale, homes | FEMA table for one- and two-family homes: https://webarchive.library.unt.edu/web/20161127152300/https://www.fema.gov/media-library-data/20130726-1827-25045-7585/tornado_mat_app_e_508.pdf ; SPC: https://www.spc.noaa.gov/efscale/ |
| Sirens | NWS Quad Cities, who sounds the sirens: https://www.weather.gov/dvn/sirenFAQ |
| After a tornado | CDC: https://www.cdc.gov/tornadoes/safety/stay-safe-after-a-tornado-safety.html ; NWS Omaha: https://www.weather.gov/oax/TipGuide |
| Lightning share | NWS Rapid City: https://www.weather.gov/unr/lm ; Boccippio and others 2001, in-cloud share over the U.S. |
| Harvest, corn | Deere harvest dates by state; Iowa State University, corn growth stages: https://crops.extension.iastate.edu/encyclopedia/corn-growth-stages |

## Entries
| Entry | What was checked | Source |
|---|---|---|
| `tower` | rising air cools into cloud; crisp, cauliflower look means strong; 100 mph; shear turns it | PSL; Basic guide; JS storms; Guide supercell 1 |
| `base` | dark, flat, no visible rain, marks the updraft, hail may still fall | Glossary; Basic guide |
| `wall` | lowering below the base at the strongest updraft; forms with rain-cooled moist air; 10 minutes of turning; about 2 miles wide | Guide supercell 2; JS storms; Basic guide |
| `tail` | from the rain toward the wall cloud, same height, motion toward the wall cloud; mistaken for tornadoes | Glossary; Guide look-alikes |
| `rain` | core north and east of the updraft; cooling by evaporation; do not enter the core | Advanced guide; Structure; Guide supercell 2; Guide safety |
| `anvil` | spreads at a stable layer, downwind; overshooting top over 10 minutes; anvil strikes far from rain | NSSL thunderstorms; Convection; Advanced guide; JS plus and minus |
| `mammatus` | pouches under the anvil; do not make severe weather | Glossary; La Crosse clouds; Guide look-alikes |
| `striations` | grooves along the flow; barber pole look means rotation; counterclockwise | Glossary; Advanced guide; Guide supercell 1 |
| `flank` | stair steps on the southwest side; feeds the storm; cycling | Glossary; Guide supercell 1; Guide tornado life |
| `slot` | drier sinking air on the west or southwest side of the wall cloud; horseshoe; over 100 mph | Dictionary; Guide supercell 2 |
| `funnel` | rotating cloud not at the ground; low pressure condenses it; debris below means tornado | Glossary; Guide tornado life; Basic guide |
| `touch` | definition; stretching tightens spin; dust first; 20 to 30 percent of supercells or fewer | Guide tornado life; JS tornadoes; NSSL tornado types; Guide supercell 1 |
| `cone` | funnel is droplets; size is not strength; EF scale. "Cone" is a plain shape word | Glossary; JS tornadoes; Guide basics |
| `stove` | mature tornadoes stand nearly upright. "Stovepipe" is a common chaser nickname; we found no NWS definition, and the page says it is a nickname | Guide tornado life; JS tornadoes |
| `trunk` | tilting as the sinking air undercuts it. "Elephant trunk" is a nickname, and the page says so | Guide tornado life; Advanced guide |
| `wedge` | at least as wide as tall, rare, looks do not prove strength; merging whirls | Glossary; Guide tornado life |
| `thin` | rope: thin; some start thin; may skip the big stage | Glossary; JS tornadoes; Advanced guide |
| `debris` | color from the soil; debris cloud confirms a tornado; debris causes most injuries | JS tornadoes; Glossary; Mobile |
| `ropeout` | sinking air cuts off the warm air; tilts and thins; still dangerous; most last under 10 minutes | Guide tornado life; Glossary; JS tornadoes |
| `twin` | satellite tornadoes, cycling storms | Guide tornado life; Triple point (tornado family); Advanced guide |
| `refl` | dBZ steps for light, moderate, heavy, hail; picture is minutes old | JS reflectivity; Guide supercell You |
| `couplet` | green toward, red away; side by side means rotation; not proof | JS velocity; Melbourne radar |
| `hook` | rain wrapped around the updraft; right rear side; mesocyclone; no promise | NSSL detection; Structure; Glossary |
| `notch` | notch on the inflow side; weak echo region | Glossary; Structure |
| `ball` | debris signature with the couplet; low correlation; weak or far ones may not show | Debris ball; JS dual-pol; NSSL detection |
| `seat` | south or southeast of a northeast mover; rain on the right, base on the left; way out; two mile gap; right turns | Basic guide; Guide supercell You; Advanced guide; Glossary |
| `moist` | Gulf moisture; heat given off when cloud forms; dew point and how 65 feels | Guide ingredients; JS ingredients; PSL; La Crosse dew point |
| `dry` | moist air lifted over dry air; north to south, spring; storms along or just east; bulge | JS ingredients; Glossary |
| `unstable` | rising air stays warmer; warm and moist below, cold above; CAPE over 2500 is high; no fixed threshold | Guide ingredients; JS ingredients; Convection; Glossary |
| `cap` | warm layer aloft; too weak, too strong, just right; late afternoon | Advanced guide; Guide ingredients; Glossary |
| `shear` | speed and direction with height; tube tipped upright; about 40 knots in 0 to 6 km; rain falls downwind | Guide supercell 1; Tip sheet; Advanced guide |
| `triple` | crossing of two boundaries is a focus; tornadoes near warm fronts; east or southeast surface wind raises the potential | Triple point; Tip sheet; Glossary |
| `cg` | ice collisions; plus on top, minus below; under 5 percent positive; 50,000 °F; 5 seconds a mile; 30 minutes | Lightning science; JS plus and minus; JS lightning safety |
| `flash` | intra-cloud lightning, sheet of light; heat lightning | NSSL lightning types |
| `hail` | grows from supercooled drops; clear and cloudy ice; 1 inch is severe; 8 inches at Vivian, SD, June 23, 2010; what to do in a car | NSSL hail; Boston |
| `bow` | sun behind you; 42 and 50 degrees; bend, bounce, bend; sun under 42 degrees | Rainbow |
| `thunder` | heated air expands; crack and rumble; 5 seconds a mile | NSSL lightning; JS lightning safety |
| `warn` | watch and warning, who issues them | NSSL FAQ; Tornado rules; Tornado messages |
| `shelter` | basement or small inside room on the lowest floor; helmet; mobile homes; windows; gyms | Tornado rules; Tornado messages; Myths |
| `bridge` | wind is stronger under an overpass; people killed; car advice | Tornado rules; Myths; Tornado one-pager; Tornado messages |
| `flood` | 12 inches floats many cars, 2 feet carries most away; over half of drownings in vehicles | Flood; Guide safety |
| `thunderin` | over 10 miles; 30 minutes; metal shell, not tires | JS lightning safety; Guide safety |
| `night` | harder to see, more deaths, alerts, shoes and flashlight; spotting at night not recommended | Night; Tornado messages; Guide safety |
| `spotter` | 350,000 to 400,000 spotters, free, about two hours | Skywarn |

Dot's questions use the same facts as the entry named in their `k`.

## The world itself (realism check, December 2026; tests in `tools/real_test.py`)
| What | How it works in the game | Checked against |
|---|---|---|
| Sun | stands where it would on that date at that latitude: due west in early April, about 23 degrees north of west in June. So rainbows are found by looking east or a little south of east | sun geometry |
| Fields | winter wheat is green in April, ripe in June, cut about two weeks later, and five days later for each degree north; corn comes up in May and is full height by mid July | Harvest, corn. The USDA table of usual dates could not be opened, so the days are close, not exact |
| Sun behind rain | thick rain and cloud hide the sun's disc and its shine on a wet road | plain observation |
| Wind near the ground | from the south-southeast ahead of a storm; windmills and turbines face it | Guide ingredients |
| Homes | nothing below 104 mph; roof gone from 104 (expected at 122); walls down from 134 (expected at 152, possible from 127) | EF scale, homes |
| Lightning | more flashes inside the cloud than strikes | Lightning share. In real life it is 60 to 90 percent; the game has a little over half, because strikes are what people photograph |
| Thunder | five seconds for each mile on the radar, low and long from far away, none past six miles | JS lightning safety. Real thunder can carry about ten miles |
| Sirens | Dot passes a report on; the town sounds its own sirens | Sirens |
| Helping | wait until the tornado has gone; stay away from wires on the ground | After a tornado. In real life do not go into damaged areas unless officials ask |

## Where the game bends the truth, and where it says so
- **Rigs are far too fast** (123 to 166 mph), get there in about a second, and drive through fields. It is an arcade racer.
- **Nobody is ever hurt.** Homes are ruined, but everyone was in shelter. This is on purpose.
- **Yellow boxes on the radar** stand for a severe storm that has begun to turn. In real life strong rotation on radar can bring a red tornado warning before there is any tornado.
- **Everything is smaller and faster.** A storm here is about 1 km across; a real one is many times that. Miles on the radar are half size. A tornado's life is one or two minutes. (Said in `wall`, `ropeout` and at the foot of the guide.)
- **Nearly every storm makes a tornado.** In real life about one in four or five supercells does, or fewer. (Said in `touch` and at the foot of the guide.)
- **Driving close, or being picked up and set down unhurt, is pretend.** (Said in `spotter`, on the title and on the last card.)
- **The forecast map** is invented for every chase. Its rules are real but simplified: wet air times lift times shear, cut by a strong lid. A real forecast also has to ask when, and busts often. Dew point numbers are typical spring values. The red stripes for a strong lid are our own sign, not a standard one; the dryline and warm front use the usual symbols.
- **What the ingredients do** (`WX` in `src/28_storms.js`): more instability gives taller towers and more hail; more shear gives longer-lived tornadoes; more shear and moisture raise the chance of a wedge. These are leanings that match the science, not measured amounts.
- **Radar colors** follow the usual order. The game's radar stands far to the southwest, so "toward" and "away" are seen from there, not from the player's car. The debris signature is drawn on the rain picture; real forecasters confirm it on another product.
- **Two tornadoes in one photo** usually come from two separate storms in the game.
- **Mammatus** are always drawn under the anvil. In real life many anvils have none.
