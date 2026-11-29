# makefun-fighting-game-20261129

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dexingouyang-cmd/makefun-fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dexingouyang-cmd/makefun-fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Ember Clash — an original two-player fighting game (vanilla JS, no libraries, no network). Kestrel, the crimson Ember Falcon, faces Brine, the teal Tide Guardian, on a rooftop at dusk. Two fighters on one screen, health bars, a 60-second timer, best-of-three rounds: jab, round kick, uppercut and a lunging Surge Rush, each with its own reach, startup and recovery; blocking eats chip damage, hits freeze the action for a frame, and a KO ends the round in a slow burst of sparks. A CPU sparring demo runs behind the title screen until you start.

Bounty: https://make.fun/bounty/best-two-player-fighting-game-20261129-1200
Slug: `best-two-player-fighting-game-20261129-1200` — $100, 50 places. Deadline: 2026-11-30 20:00 Beijing time (2026-11-30T12:00:00Z).

## Run it

```sh
node serve.ts
```

Open `game/index.html` in a desktop browser (or serve the folder with any static server, e.g. `node serve.ts` → http://localhost:8080). No network, no build step.

## How to play

- **P1 — Kestrel:** A/D move · W jump · S block · F jab · G round kick · R uppercut · T Surge Rush
- **P2 — Brine:** ←/→ move · ↑ jump · ↓ block · K jab · L round kick · I uppercut · O Surge Rush
- **Mouse:** click START FIGHT on the title screen, REMATCH after the match ends.
- **Rules:** first to 2 rounds wins the match. A round ends on KO or when the 60-second timer runs out (more health takes it). Blocking stops full damage but still takes 1 chip damage. Uppercut and Surge Rush launch the opponent; whiffing a heavy move leaves you open.

## Screenshots

`?shot=fight|clash|ko|title` stages a deterministic scene (a round kick landing with sparks / both specials mid-lunge / the K.O. banner over the fallen fighter / the title screen) and renders one frozen frame. The four JPEGs in `screenshots/` are real renders of this code.

---

<sub>Entered on [make.fun](https://make.fun/?ref=aanw1ghj&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
