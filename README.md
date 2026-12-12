# Scrabble Scores EN

Independent offline Android scorekeeper for physical English-language Scrabble games, 2–4 players. Separate app from Scrabble Scores FR (package org.lepotager.scrabblescores.en.app).

## English edition 0.1.0

100 tiles, including two blanks, English tile counts and values, automatic centre double-word bonus, letter and word premiums, crosswords, extensions, 50-point bingo, manual scores, stored profiles, bag/rack tracking, challenge workflow, endgame adjustments and history.

International reference: Collins Scrabble Words (CSW24). [Collins word checker](https://scrabblechecker.collinsdictionary.com/check/). No proprietary word list bundled; import your own authorised text list if desired. North American competitive play uses NWL2023; this edition does not claim to adjudicate that dictionary. The optional 5-point challenge bonus is awarded to the challenged player per word only if every challenged word is valid. Otherwise no penalty (family mode); loss-of-turn challenge variants are not automated. Six consecutive scoreless turns prompt closure, remaining rack values are deducted and transferred to the player going out if the bag is empty.

## Build
`node --test core/*.test.mjs`
`node scripts/build.mjs --android`
`gradle -p android assembleRelease`

The edition-en CI produces a zipaligned unsigned release. Sign only with the retained production key, outside Git, and verify before distribution. Never ship debug or unsigned packages. 
