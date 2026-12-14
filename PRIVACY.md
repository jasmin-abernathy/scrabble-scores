# Privacy — LettroScore EN

LettroScore EN is an offline scorekeeper for physical word-tile board games. It requires no account, contains no advertising or tracking, and declares no Internet permission in its Android manifest. Its WebView loads local assets and blocks network loads.

Games, scores, player names or nicknames, profiles and settings are kept in the Android WebView's private local storage. Imported personal word lists are stored locally in IndexedDB. Android app backup is disabled. No game data is synchronised to the author's server. Uninstalling the app or clearing Android app data may delete your games and settings.

The external Collins word checker and optional Revolut support link open the browser only when requested; those services have their own terms. The app does not automatically transmit the entered word or any game data to them. From version 0.1.2, pressing the copy-and-open checker button with a word entered puts that word in the Android clipboard before opening the browser. The word is submitted to the external checker only if the user pastes and submits it there; system clipboard settings may permit other authorised apps to access it. Result sharing uses the Android share sheet on explicit request. No third-party dictionary is bundled.

Contact and issue reporting: https://github.com/jasmin-abernathy/scrabble-scores/issues (do not share actual game or player data in public issues).
