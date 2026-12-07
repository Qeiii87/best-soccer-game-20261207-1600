# Harbor Cup — Coral Strikers vs Tide Rovers

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Qeiii87/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Qeiii87/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete, original 2D soccer game for the [make.fun best soccer game bounty](https://make.fun/c/best-soccer-game-20261207-1600). Five-a-side, top-down, played in desktop Chrome from static files — no build step, no network requests.

## The match

**Coral Strikers** (coral red) take on **Tide Rovers** (tide blue) in the Harbor Cup final: a 90-minute match (played in 150 seconds), two goals, a striped pitch with marked areas, a broadcast scoreboard and a clock — and a match that ends, with a full-time screen and the winner announced.

You are Coral's #9 striker. Your teammates hold their shape, make runs and call for the ball; the Rovers press you, mark your runners and tackle; both goalkeepers track the ball and dive at shots.

## How to play

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Shift | Sprint (drains stamina, shown under your player) |
| Space | Pass toward the mouse pointer |
| X / K / C | Shoot at goal (harder shots rise higher) |
| Left click | Pass toward the pointer |
| Right click | Shoot toward the pointer |
| Enter | Kick off |
| R | Play again after full time |
| M | Mute |

## Depth the judge can feel

- **Passing** — passes lead the receiver's run and travel with weight; a bad angle picks the wrong teammate.
- **Pressing** — defenders close the carrier down and tackle on a cooldown; lose the ball and your controlled player switches to the teammate nearest the play.
- **Shooting** — shots rise off the grass and dip; power scales with distance.
- **Stamina** — sprinting drains it, standing off restores it; a tired striker cannot chase.
- **The crowd** — the stands jump and the cheer swells when the ball crosses the line, under a GOAL! banner.

## Run it

Serve `game/` with any static server (for example `python3 -m http.server` inside `game/`) and open `index.html` in desktop Chrome.

## Layout

- `game/index.html` — the page, one canvas.
- `game/src/config.js` — pitch, teams, match and tuning constants.
- `game/src/rng.js` — seeded random for deterministic screenshots.
- `game/src/input.js` — keyboard and mouse.
- `game/src/physics.js` — ball and player movement, tackles, the rising shot.
- `game/src/ai.js` — teammates, pressing defenders, goalkeepers, control switching.
- `game/src/audio.js` — synthesized WebAudio: kicks, whistles, crowd cheers.
- `game/src/match.js` — clock, score, phases, passing and shooting.
- `game/src/render.js` — pitch, goals, kits, ball, scoreboard, crowd, screens.
- `game/src/shots.js` — deterministic screenshot presets (`?shot=start|play|goal|end`).
- `game/src/main.js` — the frame loop and wiring.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
