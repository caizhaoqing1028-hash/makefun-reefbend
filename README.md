# REEFBEND • The Black Tide

[![Fishing bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/caizhaoqing1028-hash/makefun-reefbend/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/caizhaoqing1028-hash/makefun-reefbend/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Let a giant run close enough to ride the wake. An extra metre can put the line into the rocks.

![A megalodon breaches as the boat pitches in a squall](screenshots/1-break.jpg)

## Play locally

Serve the game directory with any static server. For example, run
`python -m http.server 8743 --bind 127.0.0.1 --directory game`
from this repository and open [Reefbend](http://127.0.0.1:8743/) in desktop Chrome.
The game uses native browser modules and WebGL 2. It needs no build, package manager or external assets.

## First landing

1. At Widow Light the cork float starts over a mackerel school. Hold Space or the left mouse button to full power, then release.
2. Let the little taps pass. When the float dives, click or press Space once to set the hook.
3. Read the fish. Give it room during a run. While it rests, hold to reel. Too much slack lets it spit the hook.
4. A fish at the reef needs a sideways sweep. Use A/D or move the mouse left or right, returning to the centre to relax the rod. The three forecasts assume you continue the indicated input until the end of the current rush. A scrape is still recoverable. Release and sweep out quickly at the cost of 1.25 m.
5. The turquoise strip by the reef marks the wake. Finish a rush there with 22–78% tension and no scrape to recover two metres for free. If you lose the fight, the log replays up to five seconds of tension and tests other inputs from earlier positions. The comparison stops at the original loss.
6. Click again to net the fish or secure the sling. Sell for tackle, keep the catch in the log or release it with a tag. Each tag reveals a new trail for one cast at that ground.

## Plan five casts

|Input|Use|
|---|---|
|Mouse or arrows|Move the landing ring. The mint dot includes drift while sinking.|
|Tab|Aim at the next school. Adjust for range, depth and current.|
|C|Plot a course on the sea chart. Browse with A/D, cycle schools with Tab and press Space to sail. C cancels.|
|1 / 2|Change ground or tide. Watch the feeding rings move and the fish change.|
|3 / 4|Cycle owned gear or depth. A heavy jig sinks fast but scares surface feeders.|
|5|Choose the weather. Storms drive a stronger surge, blow the cast off line and add 35% to catch value.|
|E|Emergency tow in a fight. Give up 3 m of spare line and this wake to take load off the rod and clear the reef.|
|B|Visit the log and shop. Use 1–6 there to buy or equip.|
|S / T|Sell the new catch or tag it on the scale. S in the shed sells all kept fish.|
|G|Open the atlas. Q and E change grounds. Up and Down browse local species. Drag or use A/D to turn the model. Space plots a hunt. X unpins it on the water.|
|H / L|From the shop, see the seven-day archive or return to the latest catch.|
|P / M|Pause and see controls, or toggle audio. H switches pages of the manual while paused.|
|R|From the shed, confirm a replay to restore that day's starting purse and gear.|

Day value counts every landing once, including releases. The purse holds sales and bonuses for the day's value target and first pair of successful wake rides, less spending. One tank powers one emergency tow. Landing a pair of wake rides earns a single refill that day, up to the tank's capacity. All money exists only in the game. Starting a new day archives kept fish and preserves gear and records. Each cast is spent on release. Reloading during a fight forfeits that cast. Progress is local to this browser and origin.

## Follow the food chain

Eight grounds each shelter nine regular catches across three tides, two prehistoric species, a sea monster and a mythical creature. Four storm hunters each visit two grounds, bringing the atlas to 108 targets. The atlas includes fantasy reconstructions. Listed lengths are estimates in the game's world.

Tag an ordinary catch or a storm hunter to bring up the two prehistoric trails. Release a prehistoric catch to lure out a monster. To find the mythic alongside it, ride a wake on the prehistoric catch or fish the next cast in a storm. The tracker plots conditions for the next link. You still have to earn every release and compensate for drift. Selling one high-value fish can finance a deeper rig, but it closes the live trail.

## Package

Run `node main.ts` with Node 22.18+ and MAKEFUN_OUTPUT_DIR set to a new, empty output path. The entry copies the game and the four Chrome screenshots and builds the dossier with the unchanged kit library. The boat, angler, fish, landscapes, weather, shaders, textures and animations are generated in code. The instruments are drawn in Canvas. Sound is synthesized with Web Audio.

MIT licensed. The make.fun kit retains its original copyright. The bundled renderer is the unmodified Three.js r170 module build under its [MIT license](game/vendor/THREE-LICENSE.txt).
