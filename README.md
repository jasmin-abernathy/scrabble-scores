# LettroScore EN

**A free, open-source companion for physical word-tile board games.**

LettroScore was originally named Scrabble Scores. It is an independent Android scorekeeper created by **Jasmin Lévêque (Le Potager du Web)**: keep your board and tiles, and let the app calculate scores. Scorekeeping works offline, without accounts, ads or telemetry.

- [Download the signed EN APK (0.1.2)](https://app.lepotager.org/downloads/scrabble-scores-en/Scrabble-Scores-EN.apk) · [English project page](https://app.lepotager.org/en/projects/scrabble-scores-en/).
- Source and signed distribution edition: **0.1.2**, built and tested with the historical production signing certificate.
- [French edition and project overview](https://github.com/jasmin-abernathy/scrabble-scores/tree/main). Android 6.0+, with separate app IDs and independent data.

## Features

2–4 players, reusable profiles, optional timer, manual or assisted scoring, premiums, blanks, word extensions and crosses, bag and rack tracking, undo, challenges, endgame adjustments, local game history, statistics and Android result sharing. No virtual board or automatic adjudication of board placement.

International rules reference: Collins Scrabble Words (CSW24); North American competitive lists differ. No proprietary dictionary is bundled. Use the external Collins word checker or import authorised personal TXT lists, saved offline with active-list selection and explicit replacement. [Privacy](PRIVACY.md).

## Licence and attribution

Original source code and documentation are released under the [MIT License](LICENSE). You may use, copy, modify and redistribute them, including commercially, provided you retain the copyright and licence notices in copies or substantial portions. The APK also includes the licence file.

Suggested credit:

> LettroScore — original project by Jasmin Lévêque (Le Potager du Web), MIT-licensed. [Original source](https://github.com/jasmin-abernathy/scrabble-scores).

For forks, identify your own changes and maintainers. This licence does not include third-party trademarks or dictionaries. LettroScore is independent and not affiliated with Scrabble, Larousse, FFSc or Collins.

## Contribute

Developers, translators and players are welcome. See the [bilingual localisation guide](docs/LOCALIZATION.md), [contribution guidelines](CONTRIBUTING.md), [issue tracker](https://github.com/jasmin-abernathy/scrabble-scores/issues) and [security policy](SECURITY.md). Forks should use their own application ID, signing identity and distribution channel.

## English edition 0.1.2

When a word is entered, the checker button copies it to the clipboard and opens the Collins checker in the browser. With an empty field, it opens the link without altering the clipboard. Personal offline word lists are unchanged. Signed update using the historical production certificate.

## English edition 0.1.1

The visible product name is now LettroScore EN. Scoring and local storage are unchanged. This historical release was replaced by signed version 0.1.2.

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
