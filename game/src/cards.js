// Emberfall Duels — the card pool. Every card is original: a name, an ember
// cost, attack / health for creatures, and one readable effect line.
export const CARD_POOL = [
  { id: "cinder-fox",    name: "Cinder Fox",    kind: "creature", cost: 1, atk: 2, hp: 1, suit: "🔥", text: "Swift: can attack at once.", swift: true },
  { id: "ash-squire",    name: "Ash Squire",    kind: "creature", cost: 1, atk: 1, hp: 3, suit: "🛡", text: "Guard: enemies must strike it first.", guard: true },
  { id: "ember-archer",  name: "Ember Archer",  kind: "creature", cost: 2, atk: 3, hp: 2, suit: "🏹", text: "On play: deal 1 to the enemy hero.", battlecry: 1 },
  { id: "coal-golem",    name: "Coal Golem",    kind: "creature", cost: 3, atk: 2, hp: 6, suit: "🪨", text: "Guard: enemies must strike it first.", guard: true },
  { id: "spark-witch",   name: "Spark Witch",   kind: "creature", cost: 3, atk: 4, hp: 3, suit: "✨", text: "On play: draw a card.", draw: 1 },
  { id: "flame-knight",  name: "Flame Knight",  kind: "creature", cost: 4, atk: 5, hp: 4, suit: "⚔", text: "Swift: can attack at once.", swift: true },
  { id: "magma-serpent", name: "Magma Serpent", kind: "creature", cost: 5, atk: 6, hp: 5, suit: "🐍", text: "On play: deal 2 to the enemy hero.", battlecry: 2 },
  { id: "phoenix-warden",name: "Phoenix Warden",kind: "creature", cost: 6, atk: 6, hp: 7, suit: "🦅", text: "Guard. On play: heal your hero 4.", guard: true, heal: 4 },
  { id: "ember-bolt",    name: "Ember Bolt",    kind: "spell",    cost: 2, suit: "⚡", text: "Deal 3 damage to the enemy hero.", damage: 3 },
  { id: "kindle",        name: "Kindle",        kind: "spell",    cost: 1, suit: "🕯", text: "Draw 2 cards.", draw: 2 },
  { id: "second-wind",   name: "Second Wind",   kind: "spell",    cost: 2, suit: "🌬", text: "Heal your hero 6.", heal: 6 },
  { id: "inferno",       name: "Inferno",       kind: "spell",    cost: 5, suit: "🌋", text: "Deal 3 to every enemy creature.", sweep: 3 },
];

export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) { deck.push({ ...card }); deck.push({ ...card }); }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
