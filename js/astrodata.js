// Meanings for the birth chart: signs, planets, houses, aspects, nakshatras.

export const SIGN_INFO = [
  { glyph: "♈", element: "Fire", mode: "Cardinal", ruler: "Mars", key: "bold, direct and pioneering", text: "Aries energy is brave, quick and honest. It wants to start things, compete and act now. Its lesson is patience." },
  { glyph: "♉", element: "Earth", mode: "Fixed", ruler: "Venus", key: "steady, loyal and sensual", text: "Taurus energy is calm, patient and practical. It loves comfort, beauty and security, and it builds slowly. Its lesson is flexibility." },
  { glyph: "♊", element: "Air", mode: "Mutable", ruler: "Mercury", key: "curious, quick-witted and social", text: "Gemini energy is clever, talkative and restless. It learns fast, connects people and loves variety. Its lesson is focus." },
  { glyph: "♋", element: "Water", mode: "Cardinal", ruler: "Moon", key: "caring, protective and emotional", text: "Cancer energy is tender and loyal. It protects family and home and remembers everything it feels. Its lesson is not to hide in its shell." },
  { glyph: "♌", element: "Fire", mode: "Fixed", ruler: "Sun", key: "warm, proud and creative", text: "Leo energy is generous, confident and expressive. It wants to shine, lead and be appreciated. Its lesson is humility." },
  { glyph: "♍", element: "Earth", mode: "Mutable", ruler: "Mercury", key: "precise, helpful and thoughtful", text: "Virgo energy is careful, modest and useful. It notices details, improves things and serves others. Its lesson is to stop chasing perfection." },
  { glyph: "♎", element: "Air", mode: "Cardinal", ruler: "Venus", key: "fair, charming and partnership-minded", text: "Libra energy seeks balance, beauty and harmony. It is diplomatic and thrives in partnership. Its lesson is to decide and stand firm." },
  { glyph: "♏", element: "Water", mode: "Fixed", ruler: "Mars and Pluto", key: "intense, private and transformative", text: "Scorpio energy is deep, loyal and powerful. It wants truth and real intimacy, and it does nothing halfway. Its lesson is trust and letting go." },
  { glyph: "♐", element: "Fire", mode: "Mutable", ruler: "Jupiter", key: "free, optimistic and philosophical", text: "Sagittarius energy loves travel, learning and big ideas. It is honest and adventurous. Its lesson is follow-through." },
  { glyph: "♑", element: "Earth", mode: "Cardinal", ruler: "Saturn", key: "ambitious, disciplined and responsible", text: "Capricorn energy is serious, patient and goal-driven. It climbs steadily and earns respect. Its lesson is to rest and feel." },
  { glyph: "♒", element: "Air", mode: "Fixed", ruler: "Saturn and Uranus", key: "original, independent and humane", text: "Aquarius energy thinks ahead, questions rules and cares about the group. Its lesson is warmth in close relationships." },
  { glyph: "♓", element: "Water", mode: "Mutable", ruler: "Jupiter and Neptune", key: "dreamy, compassionate and intuitive", text: "Pisces energy is sensitive, artistic and spiritual. It feels what others feel. Its lesson is boundaries." }
];

export const PLANET_INFO = {
  Sun: { glyph: "☉", area: "core identity and life purpose", short: "who you are at heart" },
  Moon: { glyph: "☽", area: "emotions, needs and comfort", short: "what you need to feel safe" },
  Mercury: { glyph: "☿", area: "thinking, speaking and learning", short: "how you think and talk" },
  Venus: { glyph: "♀", area: "love, beauty, money and pleasure", short: "how you love and what you value" },
  Mars: { glyph: "♂", area: "drive, courage, anger and desire", short: "how you act and fight for what you want" },
  Jupiter: { glyph: "♃", area: "luck, growth, faith and opportunity", short: "where life expands for you" },
  Saturn: { glyph: "♄", area: "discipline, duty, fears and time", short: "where you must work hardest and grow strongest" },
  Uranus: { glyph: "♅", area: "change, freedom and surprises", short: "where you break the rules" },
  Neptune: { glyph: "♆", area: "dreams, imagination and spirituality", short: "where you dream and idealise" },
  Pluto: { glyph: "♇", area: "power, crisis and transformation", short: "where you transform deeply" },
  Node: { glyph: "☊", area: "the direction of growth and destiny (North Node)", short: "the path your soul is learning" }
};

export const HOUSE_INFO = [
  "Self, body, appearance and how you begin things",
  "Money, possessions, income and self-worth",
  "Communication, siblings, neighbours and short trips",
  "Home, family, roots and private life",
  "Love affairs, children, creativity and fun",
  "Daily work, health routines and service",
  "Marriage, partners, contracts and open rivals",
  "Shared money, intimacy, inheritance and change",
  "Travel, higher learning, beliefs and publishing",
  "Career, reputation, status and public life",
  "Friends, groups, hopes and gains",
  "Rest, secrets, solitude and spiritual life"
];

export const ASPECT_TEXT = {
  conjunction: "work as one, intensifying each other",
  sextile: "support each other with easy opportunities",
  square: "create tension that pushes you to grow",
  trine: "flow together naturally, a gift you were born with",
  opposition: "pull in opposite directions, asking for balance"
};

export const BIG_THREE = {
  Sun: "Your Sun sign is the core of who you are: your purpose, will and the light you bring.",
  Moon: "Your Moon sign is your inner world: your emotions, instincts and what you need to feel at home.",
  Asc: "Your Rising sign (Ascendant) is how you meet the world: first impressions, style and how you start things."
};

export const ELEMENT_TEXT = {
  Fire: "Fire is energy, courage and enthusiasm.",
  Earth: "Earth is practicality, patience and stability.",
  Air: "Air is ideas, communication and social connection.",
  Water: "Water is feeling, intuition and emotional depth."
};

export const NAK_TEXT = [
  "Quick, healing and full of new beginnings.", "Strong-willed and creative, with deep passions.", "Sharp, determined and cleansing like fire.",
  "Charming, artistic and drawn to comfort and growth.", "Curious and gentle, always searching.", "Intense and transforming, growth through storms.",
  "Kind and resilient, always able to start again.", "Nurturing, wise and protective, one of the most auspicious.", "Perceptive and hypnotic, with hidden wisdom.",
  "Proud and noble, honouring ancestors and tradition.", "Warm, creative and fond of pleasure and rest.", "Generous and dependable, made for partnership.",
  "Skilful with the hands, clever and helpful.", "Brilliant and artistic, a builder of beautiful things.", "Independent and flexible, moving like the wind.",
  "Goal-driven and determined to win.", "Loyal friend and devoted, success through cooperation.", "Protective and responsible, an elder's wisdom.",
  "Seeks the root of things; can uproot and rebuild.", "Confident and persuasive, hard to defeat.", "Principled and steady, final victory.",
  "A good listener and learner, rich in knowledge.", "Musical, generous and prosperous.", "Independent healer, private and mysterious.",
  "Passionate idealist with a spiritual fire.", "Calm, wise and disciplined, depth of the sea.", "Gentle guide and protector, safe journeys."
];
