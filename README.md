# REEFBEND

[![Fishing bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/caizhaoqing1028-hash/makefun-reefbend/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/caizhaoqing1028-hash/makefun-reefbend/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Give line to save it. Turn the fish before it takes that line into the reef.

![Roosterfish breaking left](screenshots/1-break.jpg)

## Play locally

Serve the game directory with any static server. For example, run
`python -m http.server 8743 --bind 127.0.0.1 --directory game`
from this repository and open [Reefbend](http://127.0.0.1:8743/) in desktop Chrome.
The game uses native browser modules and needs no build, package manager or external assets.

## First landing

1. At Bell Cay the reed float starts over a bream school. Hold Space or the left mouse button until the landing ring turns gold, then release.
2. Let the little taps pass. When the float dives, click or press Space once to set the hook.
3. Read the fish. Give it room during a run. While it rests, hold to reel. Too much slack lets it spit the hook.
4. A fish at the reef needs a sideways sweep. Use A/D or move the mouse left or right, returning to the centre to relax the rod. The three forecasts assume you continue the indicated input until the end of the current rush. A scrape is still recoverable. Release and sweep out quickly at the cost of 1.25 m.
5. Click again when the net opens. Sell for tackle, keep the catch in the log or tag and release it to reveal a giant at the same coast for the next cast only.

## Plan five casts

|Input|Use|
|---|---|
|Mouse or arrows|Move the landing ring. The mint dot includes drift while sinking.|
|Tab|Aim at the next school. Adjust for range, depth and current.|
|1 / 2|Change coast or tide. Watch the feeding rings and birds move.|
|3 / 4|Cycle owned gear or depth. A heavy jig sinks fast but scares surface feeders.|
|B|Visit the log and tackle shed between casts. Use 1–3 there to buy or equip.|
|S / T|Sell the new catch or tag it on the scale. S in the shed sells all kept fish.|
|G|Open the field guide from the shed. Space switches to the seven-day archive.|
|P / M|Pause and see controls, or toggle audio.|
|R|From the shed, confirm a replay to restore that day's starting purse and gear.|

Day value counts every landed fish once, including tagged fish. The purse records sales and one goal bonus, less tackle spending. Starting a new day archives kept fish and preserves gear and records. Each cast is spent on release. Reloading during a fight forfeits that cast. Progress is local to this browser and origin.

## Package

Run `node main.ts` with Node 22.18+ and MAKEFUN_OUTPUT_DIR set to a new, empty output path. The entry copies the game and the four Chrome screenshots and builds the dossier with the unchanged kit library. Artwork is drawn in Canvas, with projected body sections for turns, and sound is synthesized with Web Audio.

MIT licensed. The make.fun kit retains its original copyright.
