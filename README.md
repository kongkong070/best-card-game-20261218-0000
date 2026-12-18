# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kongkong070/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kongkong070/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original offline card duel against the Ash Warden. Spend ember ◆, summon
creatures with readable costs, attack and health, hide behind Guards, cast
spells, and burn the Warden from ♥30 to 0 before your own flame dies.

- Mouse: click a glowing card to play it; click a READY creature, then an
  enemy creature or "Strike hero". Guards must be struck first.
- Keyboard: 1–8 plays a card, Enter ends the turn, Esc cancels.
- Ember grows by 1 each round (max 8); swift creatures attack at once;
  fatigue burns you when your deck runs out. Score tracks damage, cards
  played, remaining health and rounds.

Static files under `game/` — open `game/index.html` via any static server,
no network needed. `main.ts` hands the game and screenshots in with the
kit's `buildDossier`.
