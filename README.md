# ✦ Numerology Reader

A website that reads a person's name and birth date in the tradition their name comes from, with a full birth chart, Vedic and Chinese astrology, tarot, forecasts, a question system and compatibility between two people.

**Live site:** https://confused-bard.github.io/numerology/

## Features

| Section | What it gives |
| --- | --- |
| Name and numbers | Life Path, Birthday and name numbers in the system that fits the name's origin |
| Birth chart (astral map) | Chart wheel, Sun, Moon and Rising sign, every planet by sign and house, aspects, element balance |
| Vedic chart (Jyotish) | Moon sign (Rashi), birth star (Nakshatra and pada), Lagna, sidereal planets, Rahu and Ketu, current Saturn and Jupiter transits including Sade Sati |
| Chinese zodiac | Animal, element and yin/yang, plus how this year treats your sign |
| Tarot | All 78 cards, card of the day, three spreads |
| Forecasts | Today, this week, this month and the next 12 months, from numbers, planets, the Chinese year and tarot |
| Ask a question | Answers about love, work, money, study, family, travel, friends or health for a chosen time frame |
| Compatibility | Couples, marriage, friends, family or work: numerology, synastry, Vedic Guna Milan (36 points), Chinese zodiac and a tarot relationship reading |

People choose which sections they want, or all of them.

## The name's origin picks the system

People are asked where their name comes from, not which system to use.

| Name origin | System |
| --- | --- |
| Arabic, Persian, Urdu, Kurdish | Abjad (حساب الجُمّل), plus the traditional burj of the name with the mother's name |
| Indian and South Asian | Chaldean / Vedic numerology (Namank, Moolank, Bhagyank) |
| Hebrew | Gematria (Mispar Hechrachi) |
| Greek | Isopsephy |
| Armenian | Armenian letter numbers |
| Chinese, Japanese, Korean | Five Grids (五格 / 姓名判断 / 성명학) from brush-stroke counts |
| Russian / Slavic | Cyrillic numerology |
| Everything else | Western (Pythagorean) |

Birth-date parts (Life Path, astrology, tarot) are the same for every origin. The exceptions: in Japan the zodiac year starts on 1 January, not Lunar New Year, and the Vietnamese zodiac has the Cat instead of the Rabbit.

## Sharing for compatibility

Person 1 sends their profile as a file, a code or an invite link. Person 2 opens the site, adds their own details and loads the file, or simply opens the link, to see how compatible they are. Profiles never include the mother's name, and nothing is sent to a server.

## How it's built

- Plain HTML, CSS and JavaScript modules; no build step and no server.
- Planet positions use Paul Schlyter's method, accurate to a few arcminutes. Houses use Whole Sign, Vedic positions use the Lahiri ayanamsa, and Lunar New Year is found from the second new moon after the winter solstice.
- Historical time zones and daylight saving come from the browser's built-in time zone data.

Because it uses JavaScript modules, open it through a web server (GitHub Pages works). Opening `index.html` directly from your files won't work.

```
js/numerology.js   name systems and date numbers
js/astro.js        planet positions, houses, Vedic chart
js/chinese.js      Chinese zodiac and Lunar New Year
js/tarot.js        78 cards and spreads
js/compat.js       compatibility, Guna Milan, profile files
js/insight.js      forecasts and the question system
js/app.js          the interface
tests/run.mjs      calculation checks: node tests/run.mjs
```

## Ideas for later

- Lock forecasts, Ask and full compatibility behind a Plus subscription
- Arabic, Hindi and Japanese versions of the interface
- AI-written answers for questions (needs a small server for the API key)
- A built-in stroke-count dictionary so CJK users don't type counts

---
*Numerology, astrology and tarot are traditions for reflection and fun, not science.*
