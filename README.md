# LettroScore EN

Original project by **Jasmin Lévêque (Le Potager du Web)** — [MIT License](LICENSE). Free to use, adapt and redistribute, including commercially, while retaining the copyright and license notice. Independent app; third-party trademarks and dictionaries are not licensed here.

This is the self-contained English edition on the `edition-en` branch. The French edition lives on [`main`](https://github.com/jasmin-abernathy/scrabble-scores/tree/main). [Create an edition in your own language (English/French guide)](docs/LOCALIZATION.md). Both Android apps can be installed side by side.

[Download the signed EN APK](https://app.lepotager.org/downloads/scrabble-scores-en/Scrabble-Scores-EN.apk) · [English project page](https://app.lepotager.org/en/projects/scrabble-scores-en/) · [Security](SECURITY.md).

Independent offline Android scorekeeper for physical English-language Scrabble games, 2–4 players. Separate app from LettroScore FR (package org.lepotager.scrabblescores.en.app).

## English edition 0.1.2 (source update)

When a word is entered, the checker button copies it to the clipboard and opens the Collins checker in the browser. With an empty field, it opens the link without altering the clipboard. Personal offline word lists are unchanged. Signed distribution is a separate release step.

## English edition 0.1.1

The visible product name is now LettroScore EN. Scoring and local storage are unchanged. The previously distributed signed APK link remains valid for 0.1.0 until a newly signed 0.1.1 APK is published.

## English edition 0.1.0

100 tiles, including two blanks, English tile counts and values, automatic centre double-word bonus, letter and word premiums, crosswords, extensions, 50-point bingo, manual scores, stored profiles, bag/rack tracking, challenge workflow, endgame adjustments and history.

International reference: Collins Scrabble Words (CSW24). [Collins word checker](https://scrabblechecker.collinsdictionary.com/check/). No proprietary word list bundled; import your own authorised text list if desired. North American competitive play uses NWL2023; this edition does not claim to adjudicate that dictionary. The optional 5-point challenge bonus is awarded to the challenged player per word only if every challenged word is valid. Otherwise no penalty (family mode); loss-of-turn challenge variants are not automated. Six consecutive scoreless turns prompt closure, remaining rack values are deducted and transferred to the player going out if the bag is empty.

## Build
`node --test core/*.test.mjs`
`node scripts/build.mjs --android`
`gradle -p android assembleRelease`

The edition-en CI produces a zipaligned unsigned release. Sign only with the retained production key, outside Git, and verify before distribution. Never ship debug or unsigned packages. 

## Distribution
The official signed APK, checksum and release metadata are hosted on app.lepotager.org. Forks must use their own app ID, signing key and distribution channel. See [localization guide](docs/LOCALIZATION.md).
