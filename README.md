# TiFdrive — Port Aurora
[Play](https://tifcode.github.io/TiFdrive/) · [Credits and licenses](credits.txt)

Standalone Three.js r160 driving sandbox with 176 Model 3 Highland vehicles, a 10-gate sprint, a free driving mode, robot pedestrians and a sidewalk walking mode. Unofficial fan project, not affiliated with Tesla.

## Controls
- W / up: accelerate. Release for speed hold, S / down or space to brake. B toggles reverse below 7 km/h. Q switches between Standard and relaxed Chill.
- A/D or arrows request the next left or right, tap again to cancel. C view, H horn, M sound, R reset to junction, Esc menu.
- E steps onto the nearest sidewalk. W accelerates, S brakes, A/D request a turn at the next sidewalk corner. Tab selects any vehicle (including moving ones); E takes control. Touch buttons also available.
- Driving off the street onto the pedestrian path is prevented. The route timer keeps running on foot.

## Model
Approximate bicycle model with steering rate, lateral grip budget, power limit, four road samples, spring/damper heave, pitch and roll. Standard targets the [Tesla Romania](https://www.tesla.com/ro_RO/model3) Premium Long Range RWD 0–100 km/h figure of 5.2 s. Chill, braking, grip and suspension are game tuning, not measured 2026 telemetry. Speed hold is a deliberate game mechanic instead of lift-off regeneration. The Optimus-inspired humanoid is built from primitives. EV sounds are synthesized per vehicle, not recordings of Tesla motors.

## Development
Node 24: npm ci, node build.cjs, node physics-test.mjs, node verify.cjs (Chromium at /usr/bin/chromium). Open index.html or serve statically.
After initial launch: push changes to a work branch and test on the private LAN. Merge into master (Pages) only on Florin's explicit approval.

## World Drive Assist (LAN review)
Speed limits for accepted turns: 24 km/h right, 32 km/h left. An overspeed request is skipped, not forced. Keep the requested speed below the threshold before entering the intersection. Signals, predictive braking, lateral traffic estimation and audio warnings are original gameplay abstractions, not Tesla software or guaranteed crash prevention. The road graph retains 81 junctions; curving coordinates are shared by visuals, vehicle directions and the map. Regional architecture is stylized, not a reconstruction of actual buildings. Run node pilot-test.mjs for logic tests.
