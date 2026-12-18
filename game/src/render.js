// Emberfall Duels — rendering: title, table, hands, boards, win / loss.
import { scoreOf } from "./engine.js";

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export function cardFace(card, opts = {}) {
  const c = el("div", "card" + (opts.mini ? " mini" : "") + (opts.playable ? " playable" : "") + (opts.selected ? " selected" : ""));
  c.append(el("div", "cost", "◆ " + card.cost));
  c.append(el("div", "suit", card.suit));
  c.append(el("div", "cname", card.name));
  c.append(el("div", "ctext", card.text));
  if (card.kind === "creature") {
    const stats = el("div", "stats");
    stats.append(el("span", "atk", "⚔ " + card.atk));
    stats.append(el("span", "hp", "♥ " + (card.curHp !== undefined ? card.curHp : card.hp)));
    c.append(stats);
  } else {
    c.append(el("div", "stats spell-tag", "SPELL"));
  }
  if (opts.keyHint) c.append(el("div", "key", opts.keyHint));
  return c;
}

function heroBar(hero, state, isFoe, handlers) {
  const bar = el("div", "hero" + (isFoe ? " foe" : " you"));
  bar.append(el("div", "portrait", hero.portrait));
  const info = el("div", "hinfo");
  info.append(el("div", "hname", hero.name));
  const hpWrap = el("div", "hpbar");
  const fill = el("div", "hpfill");
  fill.style.width = Math.max(0, (hero.hp / hero.maxHp) * 100) + "%";
  hpWrap.append(fill, el("span", "hpnum", `♥ ${hero.hp} / ${hero.maxHp}`));
  info.append(hpWrap);
  info.append(el("div", "embers", "◆".repeat(hero.ember) + "◇".repeat(Math.max(0, hero.maxEmber - hero.ember)) + `  ember ${hero.ember}/${hero.maxEmber} · deck ${hero.deck.length} · hand ${hero.hand.length}`));
  bar.append(info);
  if (isFoe && handlers.attackHero) {
    const btn = el("button", "strike", "⚔ Strike hero");
    btn.onclick = handlers.attackHero;
    bar.append(btn);
  }
  return bar;
}

function boardRow(hero, state, isFoe, handlers) {
  const row = el("div", "board");
  if (!hero.board.length) row.append(el("div", "empty", isFoe ? "— no enemy creatures —" : "— your board is empty: play a creature —"));
  hero.board.forEach((c, i) => {
    const face = cardFace(c, { mini: true, playable: !isFoe && c.ready, selected: handlers.selected === c });
    if (c.guard) face.append(el("div", "badge", "GUARD"));
    if (!isFoe && c.ready) face.append(el("div", "badge ready", "READY"));
    face.onclick = () => (isFoe ? handlers.attackCreature && handlers.attackCreature(c) : handlers.pickAttacker && handlers.pickAttacker(c));
    row.append(face);
  });
  return row;
}

export function renderTitle(root, onStart) {
  root.innerHTML = "";
  const t = el("div", "title-screen");
  t.append(el("div", "flames", "🔥 ◆ 🔥 ◆ 🔥"));
  t.append(el("h1", "game-title", "EMBERFALL DUELS"));
  t.append(el("p", "tagline", "A card duel against the Ash Warden. Spend ember ◆, summon creatures, guard your hero, and burn the Warden from ♥30 to 0 before your own flame dies."));
  const how = el("div", "howto");
  how.innerHTML = "<b>How to play</b> — Click a glowing card (or press 1–8) to play it. Click a READY creature, then click an enemy creature or <i>Strike hero</i>. Guards must be struck first. Ember grows by 1 each round. <b>Enter</b> ends your turn.";
  t.append(how);
  const btn = el("button", "big-btn", "▶  Start the duel");
  btn.onclick = onStart;
  t.append(btn);
  t.append(el("p", "foot", "Offline · keyboard + mouse · original cards, art and rules"));
  root.append(t);
}

export function renderTable(root, state, handlers) {
  root.innerHTML = "";
  const table = el("div", "table");
  const top = el("div", "topbar");
  top.append(el("span", "brand", "🔥 EMBERFALL DUELS"));
  top.append(el("span", "round", `Round ${state.round}`));
  top.append(el("span", "score", `Score ${scoreOf(state)} · damage dealt ${state.damageDealt}`));
  table.append(top);

  table.append(heroBar(state.foe, state, true, handlers));
  const foeHand = el("div", "foe-hand");
  state.foe.hand.forEach(() => foeHand.append(el("div", "cardback", "◆")));
  foeHand.append(el("span", "hand-label", "Ash Warden's hand"));
  table.append(foeHand);
  table.append(boardRow(state.foe, state, true, handlers));
  table.append(el("div", "divider", handlers.hint || "— the ember line —"));
  table.append(boardRow(state.you, state, false, handlers));
  table.append(heroBar(state.you, state, false, handlers));

  const hand = el("div", "hand");
  state.you.hand.forEach((card, i) => {
    const playable = card.cost <= state.you.ember && (card.kind !== "creature" || state.you.board.length < 5);
    const face = cardFace(card, { playable, keyHint: String(i + 1) });
    face.onclick = () => handlers.play(i);
    hand.append(face);
  });
  if (!state.you.hand.length) hand.append(el("div", "empty", "Your hand is empty."));
  table.append(hand);

  const bottom = el("div", "bottombar");
  const logBox = el("div", "log");
  state.log.slice(0, 3).forEach((l) => logBox.append(el("div", "", "• " + l)));
  bottom.append(logBox);
  const end = el("button", "big-btn end", "End turn ⏎");
  end.onclick = handlers.endTurn;
  bottom.append(end);
  table.append(bottom);
  root.append(table);
}

export function renderEnd(root, state, onRestart) {
  root.innerHTML = "";
  const won = state.winner === "you";
  const t = el("div", "title-screen " + (won ? "won" : "lost"));
  t.append(el("div", "flames", won ? "🏆 🔥 🏆" : "🌑 💀 🌑"));
  t.append(el("h1", "game-title", won ? "VICTORY!" : "DEFEAT"));
  t.append(el("p", "tagline", won
    ? `The Ash Warden crumbles to cinders in round ${state.round}. Your flame still burns at ♥${state.you.hp}.`
    : `Your flame gutters out in round ${state.round}. The Ash Warden stands at ♥${state.foe.hp} — shuffle up and duel again.`));
  const stats = el("div", "howto");
  stats.innerHTML = `<b>Final score ${scoreOf(state)}</b> · rounds ${state.round} · damage dealt ${state.damageDealt} · cards played ${state.cardsPlayed} · your ♥ ${state.you.hp} vs Warden ♥ ${state.foe.hp}`;
  t.append(stats);
  const btn = el("button", "big-btn", "↻  Duel again");
  btn.onclick = onRestart;
  t.append(btn);
  root.append(t);
}
