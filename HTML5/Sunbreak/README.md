# Sunbreak

An original HTML5 arcade racer. Sprint against five computer drivers on Azure Coast, Ember Pass and Violet Ridge. Race a solo target or the rotating daily trial. In Roam, collect twelve bolts in any order on Sol Island.

## Run and build

The checked-in index.html is ready to serve from this directory. Use Node 20 or newer for development. Run the commands from this directory.

```sh
npm ci
npm test
npm run build
python -m http.server 8080 --bind 127.0.0.1 --directory standalone
```

Visit http://127.0.0.1:8080/ to run the standalone edition. You can also open the generated Sunbreak.html directly. It bundles the fonts, models, code, sounds and graphics, and can run offline. Browser settings may limit persistent saves on file URLs. For deployment, serve the entire standalone directory from a static host.

The Playgama build is in dist. Zip its contents with index.html and playgama-bridge-config.json at the root. Use a server to test this version. It loads the stable v2 Bridge script before loading any game code. The only remote script is the SDK. The Playgama build never contacts Supabase and uses only Bridge storage. If Bridge cannot initialize, play remains available without advertising or persistent storage.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | W or up | Automatic |
| Brake | S or down | Brake |
| Turn | A and D or arrows | Left and right |
| Drift | Hold Space and turn | Hold Drift and turn |
| Boost | Hold Shift | Lightning button |
| Camera | C | Camera button |
| Pause | P | Pause button |
| Mute | M | Sound in settings |

In Roam, hold the brake to reverse. Use the island map to find the green bolts. In races, drifting above 58 km/h and crossing charge gates refills boost. The default assisted steering follows the road tangent, so countersteer to hold a line through fast bends. Eco turns off shadow maps and reduces the rendering resolution. The 4K preset fits the scene into a 3840 × 2160 render buffer while preserving aspect ratio. Auto scales down when sustained frame times are high.

## Runtime

- src/race.js runs physics in fixed 1/120-second steps. The three race paths drive the road mesh, map, steering forces and opponents. Roam uses world coordinates, shared obstacle positions and ballistic jumps.
- src/car.js and src/world.js construct the car, effects, scenery and cameras using Three.js. Canvas uses locally baked views of the same car when WebGL2 is unavailable.
- src/platform.js handles platform events, storage, interstitial state, progression and performance samples. Game time and all audio stop on platform pause, hidden tabs and full-screen ads. A finish or game over requests an interstitial. The platform controls frequency. A closed or failed ad releases input unless the platform is still paused.
- Standalone personal records stay in the browser. The daily course and target come from a read-only Supabase RPC with an embedded UTC schedule as a fallback. No player identifier or race results are sent to that service. The schema is in backend/challenges.sql. Only the client publishable key is used.
- The design reference is [Sunbreak in Figma](https://www.figma.com/design/OojUSEOwaQHpeXlThwpCUC).

## Tests

Run npm test for route continuity, wall response, race completion, competitive lines and island pickups. With Playwright Python installed and Chromium available, start a local server from the project directory on port 8123 and run the following in a separate terminal.

```sh
CHROME=/path/to/chromium python tests/browser.py http://127.0.0.1:8123/dist/
```

The flow test injects a mock Bridge, suppresses GPU draws and advances frame callbacks to simulate two races on each control scheme. It checks storage, pauses, mute, interstitial close and failure, and reload. This does not replace a visual or live advertising test.

## Assets

The coupe, roads, ramps, island and scenery are generated in code. The panorama was generated with Magnific. The free-plan Meshy previews are not distributed. Audio and dependency credits, source links and licenses are in [public/credits.txt](public/credits.txt). The WebP fallbacks are prebuilt. To refresh those after changing the car, bundle art/sprites.js into art/bake.js with esbuild, serve this folder on port 8123 and run art/bake.py with CHROME set to a Chromium executable.

For responsive menu checks run tests/layout.py. For a simultaneous two-finger steering and boost test, including rotation while paused, run tests/touch.py. Both use the same server as tests/browser.py and force the Canvas rendering path.
