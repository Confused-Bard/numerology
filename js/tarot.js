// Tarot: the 78 cards of the Rider-Waite-Smith tradition, spreads and seeded draws.
import { rng } from "./util.js";

// [name, upright keywords, reversed keywords, meaning, score -2..2]
const MAJOR = [
  ["The Fool", "new beginnings, freedom, a leap of faith", "recklessness, hesitation, bad timing", "A fresh start is calling. Trust the journey, but look before you leap.", 1],
  ["The Magician", "skill, willpower, making things happen", "manipulation, wasted talent, tricks", "You have every tool you need. Focus your will and act.", 2],
  ["The High Priestess", "intuition, secrets, inner knowing", "hidden agendas, ignoring your gut", "The answer is inside you. Be still and listen before you speak.", 1],
  ["The Empress", "abundance, care, fertility, beauty", "neglect, smothering, creative block", "Growth and comfort are around you. Nurture what you love.", 2],
  ["The Emperor", "structure, authority, stability", "control, rigidity, misuse of power", "Bring order and take responsibility. Firm boundaries protect what matters.", 1],
  ["The Hierophant", "tradition, guidance, commitment", "rebellion, breaking rules, dogma", "Learn from a teacher or tradition. Shared values and formal commitments are favoured.", 1],
  ["The Lovers", "love, union, an important choice", "imbalance, temptation, misalignment", "A heart-led choice or a meaningful bond. Choose according to your values.", 2],
  ["The Chariot", "victory, determination, control", "loss of direction, scattered effort", "Push forward with discipline. You can win if you steer firmly.", 2],
  ["Strength", "courage, patience, gentle power", "self-doubt, temper, weakness", "Quiet strength wins. Handle the situation with calm and compassion.", 2],
  ["The Hermit", "solitude, reflection, wisdom", "isolation, loneliness, withdrawal", "Step back and think. The light you need comes from within.", 0],
  ["Wheel of Fortune", "luck, cycles, turning points", "bad luck, resisting change, delays", "Things are turning. A new cycle begins; go with it.", 1],
  ["Justice", "fairness, truth, cause and effect", "unfairness, dishonesty, avoidance", "What is fair will come. Be honest and consider the consequences.", 1],
  ["The Hanged Man", "pause, surrender, new perspective", "stalling, pointless sacrifice", "Wait and see differently. A delay can reveal something important.", 0],
  ["Death", "endings, transformation, transition", "fear of change, stagnation", "Something ends so something better can begin. Let go.", 0],
  ["Temperance", "balance, moderation, healing", "excess, imbalance, impatience", "Find the middle path. Blend, adjust and be patient.", 1],
  ["The Devil", "attachment, temptation, unhealthy ties", "breaking free, release, awareness", "Notice what controls you. You hold the key to free yourself.", -1],
  ["The Tower", "sudden change, upheaval, revelation", "avoiding disaster, delayed collapse", "Something built on weak ground falls. Painful, but it clears the way for truth.", -2],
  ["The Star", "hope, healing, inspiration", "despair, lost faith, disconnection", "Hope returns. Healing is happening; keep your faith.", 2],
  ["The Moon", "illusion, fear, confusion, intuition", "clarity returning, released fear", "Not everything is as it seems. Move carefully and trust your instincts.", -1],
  ["The Sun", "joy, success, warmth, clarity", "temporary clouds, over-optimism", "Success and happiness. Everything becomes clear and bright.", 2],
  ["Judgement", "awakening, reckoning, a calling", "self-doubt, refusing the call", "A wake-up moment. Rise to a new level and answer your calling.", 1],
  ["The World", "completion, achievement, wholeness", "unfinished business, lack of closure", "A cycle completes successfully. Celebrate, then begin the next chapter.", 2]
];

const SUITS = {
  Wands: { element: "Fire", area: "drive, work, passion and creativity", cards: [
    ["inspiration, a new venture, spark", "delays, lack of direction", "A spark of passion or a new project wants to start.", 2],
    ["planning, decisions, future vision", "fear of change, poor planning", "Make a plan and choose your direction.", 1],
    ["expansion, foresight, progress", "obstacles, delays abroad", "Your efforts begin to show; look further ahead.", 1],
    ["celebration, home, harmony", "lack of support, transition", "A happy milestone or a celebration with others.", 2],
    ["competition, conflict, rivalry", "avoiding conflict, agreement", "Friction and competition. Keep it fair.", -1],
    ["victory, recognition, confidence", "ego, fall from grace", "Recognition and a public win.", 2],
    ["defending your position, perseverance", "giving up, overwhelmed", "Stand your ground; you have the advantage.", 0],
    ["speed, movement, fast news", "delays, frustration", "Things move fast. Act quickly.", 1],
    ["resilience, last stand, persistence", "exhaustion, paranoia", "You are tired but nearly there. Hold on.", 0],
    ["burden, responsibility, overload", "letting go of burdens", "You carry too much. Delegate or drop something.", -1],
    ["enthusiasm, exploring, good news", "restlessness, setbacks", "Exciting news or a new idea arrives.", 1],
    ["action, adventure, impulsiveness", "haste, anger, scattered energy", "Bold action, but don't rush blindly.", 1],
    ["confidence, warmth, determination", "jealousy, insecurity", "Lead with warmth and confidence.", 1],
    ["vision, leadership, entrepreneurship", "impulsiveness, overbearing", "Take charge of the bigger vision.", 2]] },
  Cups: { element: "Water", area: "love, emotions, friendship and intuition", cards: [
    ["new love, emotional beginning, compassion", "blocked feelings, emptiness", "A new feeling or relationship opens your heart.", 2],
    ["partnership, attraction, mutual respect", "imbalance, broken bond", "A connection between equals. Love or friendship grows.", 2],
    ["celebration, friendship, community", "overindulgence, gossip", "Good times with friends and shared joy.", 2],
    ["apathy, contemplation, missed chances", "new awareness, acceptance", "Look up: an offer may be in front of you.", -1],
    ["loss, regret, disappointment", "acceptance, moving on", "Grieve what was lost, but notice what remains.", -2],
    ["nostalgia, kindness, the past", "stuck in the past", "Sweet memories or someone from the past returns.", 1],
    ["choices, fantasy, illusion", "clarity, focus", "Many options; not all are real. Choose with care.", -1],
    ["walking away, seeking more", "fear of leaving, aimlessness", "Leave what no longer fulfils you.", 0],
    ["wishes come true, satisfaction", "smugness, unmet wishes", "The wish card: contentment and fulfilment.", 2],
    ["happiness, family harmony, fulfilment", "family tension, broken dreams", "Lasting happiness and a loving home.", 2],
    ["a sweet message, creativity, intuition", "emotional immaturity", "A gentle message of love or an intuitive idea.", 1],
    ["romance, an offer, charm", "moodiness, unrealistic hopes", "A romantic offer or invitation arrives.", 1],
    ["empathy, care, emotional security", "insecurity, co-dependence", "Lead with compassion and trust your feelings.", 1],
    ["emotional balance, diplomacy, calm", "manipulation, moodiness", "Stay calm and kind under pressure.", 1]] },
  Swords: { element: "Air", area: "thoughts, truth, decisions and conflict", cards: [
    ["clarity, breakthrough, truth", "confusion, chaos", "A clear idea or truth cuts through confusion.", 1],
    ["difficult choice, stalemate", "information overload, indecision", "You must decide; avoiding it keeps you stuck.", -1],
    ["heartbreak, sorrow, painful truth", "recovery, forgiveness", "A painful truth or hurt. Healing follows acceptance.", -2],
    ["rest, recovery, contemplation", "burnout, restlessness", "Pause and recover before the next step.", 0],
    ["conflict, defeat, winning at a cost", "reconciliation, making amends", "Ask whether winning is worth the cost.", -2],
    ["transition, moving on, calmer waters", "resistance, unfinished business", "You are leaving trouble behind.", 1],
    ["strategy, secrecy, cunning", "confession, coming clean", "Be careful whom you trust; plan quietly.", -1],
    ["feeling trapped, restriction", "release, new perspective", "The trap is partly in your mind. You can walk out.", -1],
    ["anxiety, worry, sleepless nights", "hope, reaching out", "Worry feels bigger at night. Talk to someone.", -2],
    ["painful ending, rock bottom", "recovery, regeneration", "The worst is over. From here it gets better.", -2],
    ["curiosity, new ideas, vigilance", "gossip, scattered thinking", "Ask questions and stay alert.", 0],
    ["ambition, fast action, debate", "rash words, aggression", "Act decisively but watch your words.", 0],
    ["independence, honesty, clear boundaries", "coldness, bitterness", "Speak the truth with clarity and fairness.", 0],
    ["intellect, authority, truth", "manipulation, cruelty", "Use logic and fairness to decide.", 1]] },
  Pentacles: { element: "Earth", area: "money, work, health and material life", cards: [
    ["new opportunity, prosperity, a new job", "missed chance, poor planning", "A real opportunity for money or work.", 2],
    ["balance, juggling, adaptability", "overwhelm, disorganisation", "Balance your priorities and stay flexible.", 0],
    ["teamwork, skill, building", "poor teamwork, low effort", "Good work done together is recognised.", 1],
    ["saving, security, control", "greed, letting go", "Protect what you have, but don't cling too tightly.", 0],
    ["hardship, worry, feeling left out", "recovery, help arrives", "A hard time, but help is closer than you think.", -2],
    ["generosity, giving and receiving", "debt, strings attached", "Share and receive fairly.", 1],
    ["patience, long-term investment", "impatience, poor returns", "Results take time. Keep tending your garden.", 0],
    ["hard work, skill, mastery", "perfectionism, lack of focus", "Practice and dedication improve your craft.", 1],
    ["independence, comfort, rewards", "over-working, setbacks", "You enjoy the fruits of your own effort.", 2],
    ["wealth, family, legacy", "financial loss, family disputes", "Long-term security and family blessings.", 2],
    ["study, ambition, a new skill", "lack of progress, procrastination", "Learn something practical; a chance to study or train.", 1],
    ["hard work, routine, reliability", "boredom, stagnation", "Slow and steady progress.", 1],
    ["practical care, abundance, home", "imbalance between work and home", "Care for yourself and others in practical ways.", 1],
    ["wealth, success, security", "greed, stubbornness", "Material success built on wise decisions.", 2]] }
};
const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];

export const DECK = [
  ...MAJOR.map(([name, up, rev, text, score], i) => ({ id: `M${i}`, name, arcana: "Major", number: i, up, rev, text, score })),
  ...Object.entries(SUITS).flatMap(([suit, s]) => s.cards.map(([up, rev, text, score], i) => ({ id: `${suit[0]}${i}`, name: `${RANKS[i]} of ${suit}`, arcana: "Minor", suit, element: s.element, area: s.area, up, rev, text, score })))
];

// Playing-card suits match the tarot suits and display on every device.
const SUIT_SYMBOL = { Wands: "♣", Cups: "♥", Swords: "♠", Pentacles: "♦" };
export const symbolFor = c => c.arcana === "Major" ? ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"].at(c.number) : SUIT_SYMBOL[c.suit];

export const SPREADS = {
  single: { name: "One card", positions: ["Your message"] },
  three: { name: "Past, present, future", positions: ["Past", "Present", "Future"] },
  ask: { name: "Question", positions: ["The situation", "The challenge", "The advice"] },
  love: { name: "Relationship", positions: ["You", "Them", "The bond", "Advice"] },
  cross: { name: "Five-card cross", positions: ["Now", "Challenge", "Root", "Near future", "Outcome"] }
};

// Draw cards without repeats. Same seed → same cards (no re-rolling a reading).
export function draw(seed, count, reversals = true) {
  const r = rng(seed);
  const idx = DECK.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, count).map(i => {
    const card = DECK[i];
    const reversed = reversals && r() < 0.3;
    return { ...card, reversed, score: reversed ? Math.round(card.score * -0.5) : card.score };
  });
}

export function spread(kind, seed) {
  const s = SPREADS[kind];
  return draw(seed, s.positions.length).map((c, i) => ({ position: s.positions[i], card: c }));
}
