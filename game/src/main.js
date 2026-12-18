// Emberfall Duels — boot, input (mouse + keyboard) and screenshot states.
import { newGame, playCard, attack, aiTakeTurn, log } from "./engine.js";
import { renderTitle, renderTable, renderEnd } from "./render.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = null;
let selected = null;

function hint() {
  if (selected) return `⚔ ${selected.name} ready — click an enemy creature, or Strike hero (Esc to cancel)`;
  return "Click a glowing card to play it · click a READY creature to attack · Enter ends turn";
}

function draw() {
  if (!state) return renderTitle(root, start);
  if (state.winner) return renderEnd(root, state, start);
  renderTable(root, state, {
    selected,
    hint: hint(),
    play: (i) => { if (playCard(state, state.you, state.foe, i)) { selected = null; draw(); } },
    pickAttacker: (c) => { selected = c.ready ? c : null; draw(); },
    attackCreature: (c) => { if (selected && attack(state, state.you, state.foe, selected, c)) selected = null; draw(); },
    attackHero: selected ? () => { if (attack(state, state.you, state.foe, selected, null)) selected = null; draw(); } : null,
    endTurn: () => { selected = null; aiTakeTurn(state); draw(); },
  });
}

function start() {
  state = newGame(seed + Math.floor(Math.random() * 0)); // seeded: same duel every load
  selected = null;
  draw();
}

document.addEventListener("keydown", (e) => {
  if (!state || state.winner) {
    if (e.key === "Enter" || e.key === " ") start();
    return;
  }
  if (e.key === "Enter") { selected = null; aiTakeTurn(state); draw(); }
  else if (e.key === "Escape") { selected = null; draw(); }
  else if (/^[1-8]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    if (state.you.hand[i] && playCard(state, state.you, state.foe, i)) draw();
  }
});

// Deterministic staged states so screenshots show the real game mid-duel.
function stage(shot) {
  state = newGame(7);
  const byId = (id) => state.you.deck.find((c) => c.id === id) || state.foe.deck.find((c) => c.id === id);
  const put = (hero, id, curHp, ready) => {
    const c = { ...byId(id) };
    hero.board.push({ ...c, curHp: curHp ?? c.hp, ready: !!ready });
  };
  if (shot === "title") { state = null; draw(); return; }
  state.round = 5;
  state.you.hp = 22; state.foe.hp = 17;
  state.you.maxEmber = 5; state.you.ember = 3;
  state.foe.maxEmber = 5; state.foe.ember = 0;
  put(state.foe, "coal-golem", 4, false);
  put(state.foe, "ember-archer", 2, false);
  put(state.foe, "cinder-fox", 1, false);
  put(state.you, "ash-squire", 3, true);
  put(state.you, "flame-knight", 4, true);
  put(state.you, "spark-witch", 2, false);
  state.you.hand = ["ember-bolt", "phoenix-warden", "kindle", "magma-serpent", "cinder-fox"].map((id) => ({ ...byId(id) }));
  state.foe.hand = state.foe.hand.slice(0, 4);
  state.damageDealt = 13; state.cardsPlayed = 9;
  log(state, "Flame Knight struck the Ash Warden for 5.");
  log(state, "Round 5. Your ember refills to 5.");
  if (shot === "win") { state.foe.hp = 0; state.winner = "you"; state.you.hp = 14; }
  if (shot === "loss") { state.you.hp = 0; state.winner = "foe"; state.foe.hp = 9; }
  draw();
}

const shot = params.get("shot");
if (shot) stage(shot);
else draw();
