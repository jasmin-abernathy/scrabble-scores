# LettroScore — éditions FR / EN

**LettroScore** est un compteur indépendant pour les parties physiques de Scrabble, créé par **Jasmin Lévêque (Le Potager du Web)**. Android, hors ligne pour le comptage, sans compte ni publicité.

## Editions / Éditions

L'édition française 0.1.5 est une candidate F-Droid sous la nouvelle marque LettroScore. Le lien APK FR ci-dessous reste celui de la version distribuée 0.1.4 tant qu'une nouvelle APK signée n'est pas publiée. L'édition anglaise 0.1.1 est également renommée LettroScore EN ; sa publication signée reste distincte.

| Édition | Branche | Règles | Distribution |
|---|---|---|---|
| Français 0.1.4 | [main](https://github.com/jasmin-abernathy/scrabble-scores/tree/main) | 102 jetons, ODS 9 | [APK FR signée](https://app.lepotager.org/downloads/scrabble-scores-fr/Scrabble-Scores-FR.apk) |
| English 0.1.0 | [edition-en](https://github.com/jasmin-abernathy/scrabble-scores/tree/edition-en) | 100 tiles, CSW24 | [Signed EN APK](https://app.lepotager.org/downloads/scrabble-scores-en/Scrabble-Scores-EN.apk) |

Les branches sont autonomes (moteur JavaScript, interface web, conteneur Android WebView) ; pas de compilation commune entre langues. Les deux installations ont des données et identifiants Android distincts. La branche `dev/0.1.4` est une ancienne branche de développement FR.

**Créer une version dans votre langue / Build a version in your language:** [Guide de localisation FR/EN](docs/LOCALIZATION.md). Forks et contributions bienvenus. Le code et la documentation sont sous [licence MIT](LICENSE) : usage, adaptation et redistribution libres, y compris commerciaux, avec conservation de la notice de copyright et de la licence. Crédit : Jasmin Lévêque (Le Potager du Web). Les marques et lexiques tiers ne sont pas couverts. Aucune affiliation officielle avec Scrabble.

## Prochaines versions — FR 0.1.6 et EN 0.1.2

Le bouton de vérification copie désormais le mot saisi dans le presse-papiers puis ouvre le vérificateur officiel dans le navigateur. Sans mot saisi, il ouvre simplement le lien et conserve le presse-papiers. L'import de lexique personnel reste disponible. Ces versions sont préparées dans le code ; leur publication signée est distincte. Le dossier F-Droid initial reste associé à la version FR 0.1.5.

## F-Droid — candidature française

Voir [le dossier de préparation](docs/FDROID.md). La distribution directe et la future distribution F-Droid ont des signatures distinctes sauf mise en place d'un build reproductible avec signature amont. Ne pas désinstaller une APK existante sans tenir compte des données locales.

Le lien de soutien facultatif [Revolut](https://revolut.me/jasumino) est celui de Jasmin Lévêque, auteur du projet. Il ouvre le navigateur uniquement à la demande de l'utilisateur.

## Architecture et démarrage rapide

`core/` : moteur des règles et tests ; `web/` : interface, données locales et vérificateur externe ; `android/` : application Android ; `scripts/` : bundle et tests d'interface ; `.github/workflows/` : CI.

```sh
node --test core/*.test.mjs
node scripts/build.mjs
node scripts/build.mjs --android
gradle -p android assembleDebug
```

Prérequis : Node 22, JDK 17, Gradle 8.9, SDK Android 35. Pour une release signée, suivez le guide ; aucune clé privée dans Git. Les APK existantes sont distribuées sur [app.lepotager.org](https://app.lepotager.org/). Voir [SECURITY.md](SECURITY.md).

## Références FR
- [ODS, mots autorisés (FFSc)](https://www.ffsc.fr/initiation.php?page=mots-autorises) : ODS 9 en vigueur depuis janvier 2024.
- [Règlements classiques FFSc](https://www.ffsc.fr/classique.php?page=reglements).
- [Vérificateur FFSc](https://www.ffscrabble.fr/verificateur-de-mots/).

Aucun lexique propriétaire redistribué. Le comptage ne dépend pas du dictionnaire ; la validité du mot est décidée par les joueurs ou vérifiée à l'extérieur.

## Historique des versions françaises

### Version 0.1.0 — Compteur de lettres
Première implémentation hors ligne, en français, avec interface originale (HTML/CSS/JS) et conteneur Android WebView natif. Les parties sont sauvegardées sur l'appareil. Aucun compte et aucune permission Internet.

`node --test core/*.test.mjs` lance les tests du moteur.
`node scripts/build.mjs` génère le bundle du site local (ouvrir web/index.html).
`node scripts/build.mjs --android` prépare les ressources locales Android.
Avec JDK 17, SDK Android 35 et Gradle 8.9 : `gradle -p android assembleDebug`.
Le workflow GitHub Actions construit l'APK de test et la met à disposition en artifact si la compilation réussit.

### Périmètre implémenté
- 2 à 4 joueurs, chronomètre facultatif, sauvegarde, historique, statistiques, couleurs fixes distinctes par joueur.
- Comptage manuel avec suivi optionnel, ou assisté avec bonus de lettres et mots, jokers, mots croisés, correction et annulation.
- Fin de partie : répartition des lettres restantes, transfert de points si chevalet vidé et sac vide, déductions seules si blocage. Si inventaire incomplet, saisie directe et confirmation.
- Partage des résultats en texte via Android.

### À vérifier / compléter
Validation sur Android réel (WebView, clavier, sauvegarde, zone système), exports PDF/PNG/CSV, couleurs personnalisables, chronomètre personnalisé, tests de bout en bout (état historique à cette version). Le lexique ODS n'est pas inclus. Le calculateur ne vérifie pas le placement exact sur le plateau ni l'admissibilité des mots : ces éléments sont contrôlés par les joueurs.


### 0.1.3 — évolutions françaises

- Joueurs réutilisables, compteurs de sac, de chevalet et de jetons posés (identité facultative en mode manuel).
- Recherche dans les mots enregistrés, raccords proposés et prolongements explicites ; conservation des jokers connus. Sans carte du plateau, les raccords ambigus sont à confirmer. Les anciens tours manuels sans lettres ne fournissent pas de mots ni de données lexicales.
- Proposition de clôture lorsque le sac et un chevalet sont vides, ou après trois passes consécutives par joueur. Les échanges nécessitent sept jetons dans le sac.
- Contestation du dernier coup, annulation complète si un mot est refusé, pénalité de 5 points pour chaque contestation injustifiée (facultative en famille).
- Référence ODS 9 et [vérificateur officiel FFSc](https://www.ffscrabble.fr/verificateur-de-mots/) ouvert dans le navigateur. Aucun lexique ODS distribué ni appel automatisé au site. Mode familial avec confirmation des mots, ou vérification locale si l'utilisateur importe son propre lexique autorisé au format TXT (un mot par ligne).
- APK de test isolée (identifiant temporaire distinct de 0.1.2, certificats de debug CI non stables). Pas de migration automatique des données entre les deux installations.

- Bonus de 50 points automatique à sept jetons en mode manuel, avec option « déjà inclus ».


### 0.1.4 — première version de distribution

- Actions Passer/Échanger au-dessus de la saisie ; autres actions en pleine largeur et colorées.
- Paramètres : profil personnel et pseudonyme réutilisé, enregistrement automatique et suppression volontaire des joueurs sans effacer les parties.
- Saisie directe des chevalets réels lorsque des lettres posées sont inconnues, y compris en mode mixte.
- Soutien facultatif via le lien Revolut du Potager du Web.
- Identifiant Android stable : `org.lepotager.scrabblescores.fr.app` ; versionCode 5. Les versions de test antérieures utilisent des identifiants et/ou certificats différents ; elles ne sont pas remplacées.
- Le workflow produit un APK release non débogable, aligné et non signé. Le signer hors CI avec la clé de production conservée dans un espace privé, jamais dans Git. Conserver cette clé pour chaque mise à jour. Exemple (apksigner issu des Android Build Tools) : `java -jar apksigner.jar sign --ks /chemin/vers/cle.p12 --ks-key-alias scrabble-scores-fr --out LettroScore-FR-0.1.4.apk app-release-aligned-unsigned.apk`. Vérifier ensuite avec `java -jar apksigner.jar verify --verbose --print-certs LettroScore-FR-0.1.4.apk`.

### Distribution publique

Après compilation, signature et vérification du certificat de production, publier ensemble `Scrabble-Scores-FR.apk`, `SHA256SUMS.txt` (sortie de `sha256sum Scrabble-Scores-FR.apk`) et `release.json` dans le dépôt `jasmin-abernathy/executive-function-app`, branche main, sous `web/app.lepotager.org/downloads/scrabble-scores-fr/`. Le déploiement du catalogue récupère automatiquement ces fichiers. Ne jamais publier un APK de test ou non signé à cet emplacement. URL permanente : https://app.lepotager.org/downloads/scrabble-scores-fr/Scrabble-Scores-FR.apk. Vérifier la somme de contrôle après téléchargement HTTP. Certificat SHA-256 de production : `b4a0d8efffecee9ec1a8a432f9c8ca97e8d8d7cf14e448053ec058700a3c5d62`. Clé et mot de passe hors Git.
