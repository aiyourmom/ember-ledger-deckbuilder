# ember-ledger-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aiyourmom/ember-ledger-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aiyourmom/ember-ledger-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ember Ledger** is an original roguelike deckbuilder set in a drowned bell tower. You are the Keeper, carrying the last dry flame and a ledger of debts, climbing nine branching rooms of fights, elites, shops, rests and relics to ring the Bell Warden down.

- 24 original cards in three suits: Ember stacks Burn and calls it due, Ledger turns Block and gold into damage, Tide draws and refunds energy.
- Every enemy telegraphs its next move as a big intent bubble, so each turn is a plan: block the hit, race the buff, or set up a detonation.
- A branching map of nine floors ending at the boss, card rewards (choose 1 of 3), a shop, rest sites that heal or upgrade, and relics that bend the rules.
- One seeded RNG drives the map, shuffles, rewards and enemy choices: the same seed is the same run, every time.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Or serve the `game/` folder with any static HTTP server and open `game/index.html`. The game is plain static files with no build step and no network requests.

**Controls:** mouse to click cards and rooms; keys `1`-`9` play a card, `E` or Space ends the turn, `M` peeks at the map mid-fight. Add `?seed=<number>` to the URL to replay a specific tower.

**Hand-in program:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

Entered for the make.fun bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
