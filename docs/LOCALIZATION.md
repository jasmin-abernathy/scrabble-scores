# Créer une édition dans votre langue / Create an edition in your language

LettroScore — projet original / Original project: **Jasmin Lévêque (Le Potager du Web)** — [jasmin-abernathy](https://github.com/jasmin-abernathy), [site](https://app.lepotager.org/). License: [MIT](../LICENSE).

[English instructions](#english-instructions) · [Instructions françaises](#instructions-françaises)

## Instructions françaises

### 1. Choisir une base, sans modifier les éditions d'origine

Le dépôt n'est pas encore un moteur multilingue paramétrable en un fichier : chaque édition est une branche autonome partageant la même architecture. C'est délibérément la méthode suivie pour créer l'anglais à partir du français.

| Branche | Édition | Jetons | Lexique de référence |
|---|---|---:|---|
| `main` | FR 0.1.5 | 102 | ODS 9, Larousse / FFSc |
| `edition-en` | EN 0.1.1 | 100 | Collins Scrabble Words, CSW24 |

Faites un fork du dépôt (décochez « Copy the main branch only » pour récupérer aussi l'anglais), puis clonez **votre fork** (remplacez VOTRE-COMPTE). Par exemple pour une édition espagnole :

```sh
git clone https://github.com/VOTRE-COMPTE/scrabble-scores.git
cd scrabble-scores
git switch -c edition-es origin/edition-en
```

Pour partir du français : `git switch -c edition-es origin/main`. Utilisez un code de langue explicite, éventuellement une variante régionale (p. ex. `edition-en-us`). Ne fusionnez pas directement une édition dans une autre : les règles, textes et sauvegardes peuvent différer. Reportez les corrections communes par petits commits adaptés et testés.

### 2. Rechercher les règles AVANT d'écrire le code

Documentez les sources officielles, la variante régionale, la date/version du règlement, le nombre de jetons, la quantité et la valeur de chaque type, les jokers, la taille du chevalet, les primes, le bonus de pose complète, la règle d'échange, le nombre de tours sans score avant blocage, la fin de partie et la contestation. Choisissez le lexique officiel local ; ne supposez pas qu'un dictionnaire généraliste ni un lexique d'une autre région convient.

### 3. Comprendre les fichiers à adapter

| Fichier | Modification |
|---|---|
| `core/scoring.mjs` | Table `TILES` : quantité et points par jeton, primes, joker, comptage, solde final |
| `core/game.mjs` | Entrées, normalisation, locale, inventaire, sac, ouverture, raccords, échanges, contestation, sauvegardes et règles de blocage |
| `web/app.js` | Traductions, choix des jetons, labels de tours, dates, import lexical, URL de vérification, clé localStorage propre à l'édition |
| `web/index.html` | Attribut `lang`, titre, métadonnées, éléments statiques |
| `web/style.css` | Longues traductions, écriture droite-à-gauche, polices/clavier, mise en page adaptée si nécessaire |
| `android/app/build.gradle` | Identifiant Android unique, versionName, versionCode, SDK |
| `android/app/src/main/AndroidManifest.xml` | Nom de l'application, label |
| `android/app/src/main/java/org/lepotager/scrabblescores/MainActivity.java` | URL du dictionnaire ouverte par Android, libellés natifs, notifications, partage et don |
| `android/app/src/main/res/` | Thème et icône originaux, éventuellement adaptés |
| `android/settings.gradle` | Nom du projet de compilation (facultatif) |
| `core/*.test.mjs`, `scripts/smoke.cjs` | Valeurs attendues, mots d'exemple, scénarios et sélecteurs de la nouvelle langue |
| `.github/workflows/` | Branche déclenchant la CI, noms des artifacts, libellés |

Ne modifiez pas `web/bundle.js` ni `android/app/src/main/assets/` directement : `scripts/build.mjs` génère ces fichiers.

### 4. Adapter les jetons et l'alphabet

Extrait de la table anglaise (incomplet, à titre d'exemple) :

```js
// Clé du jeton : [nombre d'exemplaires, valeur en points]
A: [9, 1],
Q: [1, 10],
Z: [1, 10],
'?': [2, 0]
```

Renseignez **tous** les jetons dans `TILES`. Calculez le total à partir de cette table pour éviter un 100 ou 102 restant caché dans le moteur :

```js
const totalTiles = Object.values(TILES).reduce((total, [quantity]) => total + quantity, 0);
// Dans summarize(), remplacer le total codé en dur par :
let bag = totalTiles - 7 * game.players.length;
```

Le moteur actuel utilise `normalizeWord()` et `parseTiles()`, des expressions [A-Z] et des indices de caractères. Pour des lettres distinctes telles que Ñ, Å, Ö, ou des jetons multigraphes, **ne retirez pas aveuglément les diacritiques et ne découpez pas simplement chaque caractère**. Utilisez une normalisation NFC, des clés de jetons conformes au jeu et une segmentation explicite pour les multigraphes ou écritures complexes. Adaptez aussi l'affichage, les limites du plateau, le comptage en nombre de jetons, les raccords, les jokers, le format d'import et les regex de l'historique. Cette évolution dépasse une simple traduction ; le support effectif doit être testé avant de publier.

### 5. Adapter le règlement et les mots

- Dans `summarize`, recalculez sac, chevalets et blocage. FR : trois passes par joueur ; EN : six tours consécutifs sans point.
- Conservez le double du centre au premier coup et l'application des primes aux seuls nouveaux jetons, si le règlement le prévoit. Un jeton croisant deux mots reçoit sa prime dans chaque mot mais n'est retiré du stock qu'une fois.
- Adaptez le bonus et la fin de partie (les valeurs des chevalets sont déduites ; le joueur ayant vidé son chevalet lorsque le sac est épuisé reçoit leur somme si prévu par les règles).
- Adaptez les modes de contestation : FR et EN ne pénalisent pas de la même manière. Aucun jugement automatique par le lexique distant.
- Traduisez **tous** les textes visibles et messages d'erreur sans modifier involontairement les identifiants d'action. Certains libellés de tours servent également au moteur (passe, échange, coup refusé) : alignez les deux couches.
- Mettez à jour `DICTIONARY_URL` dans `web/app.js` **et** l'URL de `NativeShare.dictionary()` dans Java. Le vérificateur est ouvert dans le navigateur, sans scraping ni API supposée. L'import TXT local n'est permis qu'avec un lexique dont l'utilisateur dispose légalement. Ne redistribuez pas un corpus propriétaire, un logo ou des ressources officielles sans autorisation. L'application est indépendante, pas un produit officiel.

### 6. Identité et compilation

Choisissez un identifiant Android sous votre propre espace de noms (ex. `org.example.lettroscore.es`), une clé localStorage distincte, un label et des versions propres. Les identifiants et clés de stockage des éditions existantes sont historiques : conserver ceux-ci pour ne pas perdre l’historique et la continuité des mises à jour. Les installations FR/EN sont séparées et leurs parties ne doivent pas être réinterprétées avec une autre table. Conservez le namespace Java et le chemin de `MainActivity.java` ensemble si vous les renommez. Remplacez ou retirez le bouton de don si vous le souhaitez ; ne le présentez jamais comme un soutien à votre propre projet tant qu'il pointe vers le créateur original.

Prérequis : Node.js 22, JDK 17, Gradle 8.9, SDK Android 35 et Build Tools 35.0.0. Depuis la racine :

```sh
node --test core/*.test.mjs
node scripts/build.mjs
node --check web/bundle.js
npm install --no-save playwright@1.51.1
npx playwright install chromium
node scripts/smoke.cjs
node scripts/build.mjs --android
gradle -p android assembleDebug
gradle -p android assembleRelease
```

Le premier APK sert aux tests. Le second est non signé ; la CI produit un paquet release aligné. Préparez votre propre clé de distribution hors Git et signez un APK aligné avec les outils Android :

```sh
keytool -genkeypair -keystore /chemin/prive/edition-es.p12 -storetype PKCS12 \
  -alias edition-es -keyalg RSA -keysize 3072 -validity 10000
# Exécuter zipalign sur l'APK non signé, puis :
apksigner sign --ks /chemin/prive/edition-es.p12 --ks-key-alias edition-es \
  --out LettroScore-ES.apk app-release-aligned-unsigned.apk
apksigner verify --verbose --print-certs LettroScore-ES.apk
sha256sum LettroScore-ES.apk
```

La clé, son mot de passe et toute information personnelle restent privés ; ne demandez jamais les clés FR/EN. Gardez le même identifiant et le même certificat pour vos mises à jour, en incrémentant versionCode. Testez l'installation et la mise à jour sur un vrai appareil. Publiez uniquement sur votre propre canal de diffusion, distinct des téléchargements officiels du créateur, avec la checksum, la version et le lien vers votre fork.

### 7. Liste de vérification

- [ ] Distribution complète et valeurs de chaque jeton contre les sources ; aucun stock négatif.
- [ ] Premier mot (double centre), primes L2/L3/M2/M3, anciennes primes ignorées, joker à zéro, plusieurs mots & prolongements.
- [ ] Bonus pour chevalet complet en score assisté et manuel, sans double saisie du bonus.
- [ ] Sac/chevalets, échanges, passage, annulation et contestation ; fin normale et blocage.
- [ ] Inventaire inconnu et saisie manuelle des chevalets ; calcul final et égalités.
- [ ] Lettres répétées, caractères propres à la langue, jokers, import et recherche.
- [ ] 2–4 joueurs, profils, historique, redémarrage et sauvegarde isolée ; interface mobile et accessibilité.
- [ ] URL du vérificateur dans navigateur ET Android, aucune redistribution de lexique non autorisée.
- [ ] CI adaptée, APK signé avec votre clé, somme de contrôle, installation et mise à jour.
- [ ] Inclure le fichier LICENSE et le copyright de Jasmin Lévêque ; indiquer clairement les modifications, la langue et le nom du mainteneur de votre fork.

## English instructions

### 1. Fork a real edition

This is not yet a single-file configurable multilingual engine. Each language lives on a self-contained branch with the same architecture: `main` is FR (102 tiles, ODS 9), `edition-en` is EN (100 tiles, CSW24). Fork the repository with all branches (uncheck “Copy the main branch only”), clone your fork, then branch from the nearest edition:

```sh
git clone https://github.com/YOUR-ACCOUNT/scrabble-scores.git
cd scrabble-scores
git switch -c edition-es origin/edition-en
```

Use a language code and optional regional variant, e.g. `edition-es` or `edition-en-us`. Do not blindly merge the language branches; port and test common changes deliberately.

### 2. Research and adapt all layers

Record dated official sources: full tile distribution/values, blanks, rack size, center and other premiums, bingo, exchange, scoreless-turn limits, rack deductions/transfer, challenge rules and the current regional word list.

- `core/scoring.mjs`: `TILES` maps each **physical tile** to `[quantity, points]` (e.g. English `A:[9,1]`, `Q:[1,10]`, `'?':[2,0]`). Calculate inventory size from the table, not a hard-coded 100/102. Verify premium and blank scoring, endgame and unique physical tile consumption across words.
- `core/game.mjs`: normalization, input parsing, locale, inventory/racks, opening and crossing logic, exchanges, challenge and end-of-game decisions. FR stops after three passes per player; EN after six consecutive scoreless turns. Do not assume local rules are identical.
- **Alphabet caution:** current code assumes A–Z and often character indexes. For Ñ, Å, Ö, multigraph tiles or complex scripts, preserve distinct letters (use NFC and explicit tile tokenization instead of stripping marks), then update regexes, token counts, word/crossing segmentation, history, UI and lexicon import. Translation alone is insufficient.
- `web/app.js`: translate all visible text and errors, turn labels (some are also used by the engine), locale/date formats, placeholders, tile picker and dictionary description; keep stable internal action IDs. Change the localStorage key for isolation. `web/index.html`: language, title and static strings; `web/style.css`: adapt layout/RTL if needed.
- Update both `DICTIONARY_URL` in web/app.js and `NativeShare.dictionary()` in `android/app/src/main/java/org/lepotager/scrabblescores/MainActivity.java`. Translate native error toasts and share labels. The existing checker opens the public website; no automated scraping or proprietary dictionary is bundled. Use an authorised word list only for local TXT imports. Check regional differences (e.g. CSW24 versus NWL2023).
- Set a unique `applicationId` in `android/app/build.gradle`, label in AndroidManifest.xml, optional project name in android/settings.gradle and own versionName/versionCode. Keep Java namespace and path consistent if renamed. Choose your own app name/artwork as needed; no official trademark affiliation. Optional donation link may be kept as original author support, removed or replaced transparently.
- Update `core/*.test.mjs`, `scripts/smoke.cjs` and both CI workflows' branch filters and artifact names. Do not edit generated web/bundle.js or Android assets directly.

### 3. Build, verify, release

Install Node.js 22, JDK 17, Gradle 8.9, Android SDK 35 and Build Tools 35.0.0; commands are identical regardless of language:

```sh
node --test core/*.test.mjs
node scripts/build.mjs
node --check web/bundle.js
npm install --no-save playwright@1.51.1
npx playwright install chromium
node scripts/smoke.cjs
node scripts/build.mjs --android
gradle -p android assembleDebug
gradle -p android assembleRelease
```

Test center double word, fresh letter/word premiums, blank, shared tiles, extensions, bingo in both modes, bag counts, passes/exchanges, challenges, undo, actual rack entry after manual scores, finishing and blocked games, persistence, special characters, word checker in Android/browser and profiles. Verify on real devices.

Release output must be aligned, signed with **your own private key**, checked with `apksigner verify --verbose --print-certs`, and published on your own download channel alongside SHA-256. See French section for equivalent signing commands. Never commit keys/passwords or impersonate the official FR/EN builds. Retain your signing identity across updates and increment versionCode.

### 4. Attribution

MIT permits free use, modification, redistribution and commercial reuse; include [LICENSE](../LICENSE) and the original copyright notice in copies/substantial portions, including distributed APKs. Credit **Jasmin Lévêque (Le Potager du Web)** and link to the original project in your README; identify your own changes and edition. This license applies to original project software/documentation, not third-party trademarks, external dictionaries or independently licensed dependencies.
