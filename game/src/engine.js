// Emberfall Duels — rules engine: heroes, ember, hands, boards, combat, AI.
import { buildDeck } from "./cards.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newHero(name, portrait) {
  return { name, portrait, hp: 30, maxHp: 30, ember: 0, maxEmber: 0, hand: [], board: [], deck: [], fatigue: 0 };
}

export function newGame(seed) {
  const rng = mulberry32(seed);
  const you = newHero("You — Embercaller", "🧙");
  const foe = newHero("Ash Warden", "👹");
  you.deck = buildDeck(rng);
  foe.deck = buildDeck(rng);
  const state = { you, foe, round: 1, turn: "you", log: [], winner: null, damageDealt: 0, cardsPlayed: 0 };
  for (let i = 0; i < 4; i++) drawCard(state, you);
  for (let i = 0; i < 4; i++) drawCard(state, foe);
  startTurn(state, you);
  log(state, "The duel begins. Spend ember, summon creatures, strike the Ash Warden down to 0.");
  return state;
}

export function log(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 6);
}

export function drawCard(state, hero) {
  if (hero.deck.length === 0) {
    hero.fatigue += 1;
    hero.hp -= hero.fatigue;
    log(state, `${hero.name} has no cards left and burns for ${hero.fatigue}.`);
    checkEnd(state);
    return;
  }
  if (hero.hand.length < 8) hero.hand.push(hero.deck.pop());
}

export function startTurn(state, hero) {
  hero.maxEmber = Math.min(8, hero.maxEmber + 1);
  hero.ember = hero.maxEmber;
  for (const c of hero.board) c.ready = true;
  drawCard(state, hero);
}

export function canPlay(state, hero, card) {
  return !state.winner && card.cost <= hero.ember && (card.kind !== "creature" || hero.board.length < 5);
}

export function playCard(state, hero, foe, index) {
  const card = hero.hand[index];
  if (!card || !canPlay(state, hero, card)) return false;
  hero.hand.splice(index, 1);
  hero.ember -= card.cost;
  if (hero === state.you) state.cardsPlayed += 1;
  if (card.kind === "creature") {
    hero.board.push({ ...card, curHp: card.hp, ready: !!card.swift });
    log(state, `${hero.name} summons ${card.name} (${card.atk}/${card.hp}).`);
  } else {
    log(state, `${hero.name} casts ${card.name}.`);
  }
  if (card.battlecry) hurtHero(state, foe, card.battlecry, hero);
  if (card.damage) hurtHero(state, foe, card.damage, hero);
  if (card.heal) hero.hp = Math.min(hero.maxHp, hero.hp + card.heal);
  if (card.draw) for (let i = 0; i < card.draw; i++) drawCard(state, hero);
  if (card.sweep) {
    for (const c of foe.board) c.curHp -= card.sweep;
    foe.board = foe.board.filter((c) => c.curHp > 0);
    log(state, `Inferno scorches the enemy board for ${card.sweep}.`);
  }
  checkEnd(state);
  return true;
}

export function hurtHero(state, hero, amount, source) {
  hero.hp -= amount;
  if (source === state.you) state.damageDealt += amount;
  checkEnd(state);
}

export function legalTargets(foe) {
  const guards = foe.board.filter((c) => c.guard);
  return guards.length ? guards : null; // null means the hero may also be struck
}

export function attack(state, hero, foe, attacker, target) {
  // target: a creature on foe.board, or null for the enemy hero.
  if (!attacker.ready || state.winner) return false;
  const guards = foe.board.filter((c) => c.guard);
  if (guards.length && (!target || !target.guard)) return false;
  attacker.ready = false;
  if (target) {
    target.curHp -= attacker.atk;
    attacker.curHp -= target.atk;
    log(state, `${attacker.name} clashes with ${target.name}.`);
    hero.board = hero.board.filter((c) => c.curHp > 0);
    foe.board = foe.board.filter((c) => c.curHp > 0);
  } else {
    log(state, `${attacker.name} strikes ${foe.name} for ${attacker.atk}.`);
    hurtHero(state, foe, attacker.atk, hero);
  }
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.winner) return;
  if (state.foe.hp <= 0) state.winner = "you";
  else if (state.you.hp <= 0) state.winner = "foe";
}

export function scoreOf(state) {
  return state.damageDealt * 10 + state.cardsPlayed * 5 + Math.max(0, state.you.hp) * 2 - state.round * 3;
}

// The Ash Warden: plays its most expensive affordable cards, trades into
// guards, otherwise goes for the hero. Deterministic for a given state.
export function aiTakeTurn(state) {
  const foe = state.foe, you = state.you;
  startTurn(state, foe);
  let guard = 0;
  while (!state.winner && guard++ < 12) {
    let best = -1;
    for (let i = 0; i < foe.hand.length; i++) {
      if (canPlay(state, foe, foe.hand[i]) && (best < 0 || foe.hand[i].cost > foe.hand[best].cost)) best = i;
    }
    if (best < 0) break;
    playCard(state, foe, you, best);
  }
  for (const c of [...foe.board]) {
    if (state.winner || !c.ready || c.curHp <= 0) continue;
    const guards = you.board.filter((g) => g.guard);
    if (guards.length) attack(state, foe, you, c, guards[0]);
    else if (you.board.length && c.atk >= you.board[0].curHp && you.board[0].atk >= 4) attack(state, foe, you, c, you.board[0]);
    else attack(state, foe, you, c, null);
  }
  if (!state.winner) {
    state.round += 1;
    state.turn = "you";
    startTurn(state, you);
    log(state, `Round ${state.round}. Your ember refills to ${you.ember}.`);
  }
}
