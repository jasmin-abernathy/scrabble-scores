# LettroScore — éditions FR & EN

**Le compagnon libre pour compter les points lors de parties de jeux de lettres sur plateau physique.**

LettroScore (anciennement Scrabble Scores) est une application Android indépendante créée par **Jasmin Lévêque — Le Potager du Web**. Gratuite, sans compte ni publicité, elle laisse les joueurs utiliser leur plateau et leurs jetons ; le téléphone s'occupe des calculs et de l'historique. Le calcul fonctionne hors connexion.

## Télécharger / Download

| Édition | Dernière APK signée du catalogue | Code source actuel | Règles |
|---|---|---|---|
| Français | [FR 0.1.6](https://app.lepotager.org/downloads/scrabble-scores-fr/Scrabble-Scores-FR.apk) · [fiche FR](https://app.lepotager.org/projets/scrabble-scores-fr/) | [main — 0.1.6](https://github.com/jasmin-abernathy/scrabble-scores/tree/main) | 102 jetons · ODS 9 |
| English | [EN 0.1.2](https://app.lepotager.org/downloads/scrabble-scores-en/Scrabble-Scores-EN.apk) · [English page](https://app.lepotager.org/en/projects/scrabble-scores-en/) | [edition-en — 0.1.2](https://github.com/jasmin-abernathy/scrabble-scores/tree/edition-en) | 100 tiles · CSW24 |

Android 6.0 et versions ultérieures. Les deux éditions peuvent cohabiter : leurs identifiants Android et leurs données sont distincts. FR 0.1.6 et EN 0.1.2 ont été compilées, testées, signées avec leurs certificats de production historiques et déposées dans le catalogue de distribution directe. La recette F-Droid mise à jour propose FR 0.1.6 ; [demande d'inclusion #5010](https://gitlab.com/fdroid/rfp/-/work_items/5010).

## Fonctionnalités

- 2 à 4 joueurs, profils réutilisables, chronomètre facultatif.
- Saisie manuelle ou calcul des mots avec bonus de cases, jokers et prolongements.
- Suivi du sac et des chevalets ; correction, annulation et contestation des tours.
- Décompte des lettres restantes, classement final, historique, statistiques et partage des résultats.
- Vérification de mots via le navigateur ou des lexiques TXT personnels importés par l'utilisateur, conservés hors ligne avec sélection du dictionnaire actif et remplacement explicite. Le mot saisi est copié dans le presse-papiers lors de l'ouverture du vérificateur.

LettroScore ne remplace pas le plateau : le placement et l'admissibilité des mots restent à confirmer par les joueurs. Aucun dictionnaire propriétaire n'est inclus. Aucun compte, publicité, télémétrie ni permission Internet dans l'APK ; [confidentialité](PRIVACY.md).

## Licence libre et crédit d'auteur

Le code source et la documentation originale sont disponibles sous la [licence MIT](LICENSE). Cela autorise l'utilisation, la copie, la modification, la redistribution et l'usage commercial, à condition de conserver la notice de copyright et le texte de licence dans toutes les copies ou portions substantielles. Les APK incluent également le fichier de licence.

Crédit conseillé pour vos adaptations et redistributions :

> LettroScore — projet original de Jasmin Lévêque (Le Potager du Web), sous licence MIT. [Code source original](https://github.com/jasmin-abernathy/scrabble-scores).

Les adaptations peuvent porter un autre nom et avoir leurs propres mainteneurs. Indiquez clairement vos modifications. La licence ne couvre pas les marques ou dictionnaires appartenant à des tiers ; LettroScore n'est ni une application officielle de Scrabble, de Larousse, de la FFSc ou de Collins, ni affiliée à ces organismes ou marques.

## Contribuer / Contribute

Les développeurs, traducteurs et joueurs sont les bienvenus ! Pour créer une nouvelle édition linguistique, adapter les valeurs et la distribution des jetons, l'interface et les règles de référence, utilisez le [guide bilingue de localisation](docs/LOCALIZATION.md). Voir aussi [les consignes de contribution](CONTRIBUTING.md) et [les tickets GitHub](https://github.com/jasmin-abernathy/scrabble-scores/issues).

## F-Droid — candidature française

Voir [le dossier de préparation](docs/FDROID.md). La candidature ne constitue pas une annonce de disponibilité. La distribution directe et F-Droid peuvent utiliser des signatures distinctes ; ne désinstallez pas l'APK existante sans tenir compte de la perte éventuelle des données locales.

Le [soutien volontaire au développeur](https://revolut.me/jasumino) est facultatif.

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

### 0.1.6 — mise à jour signée

- Copie du mot dans le presse-papiers à l'ouverture du vérificateur ; aucun changement du presse-papiers si le champ est vide. Les tests et la compilation ont réussi. Distribution signée avec le certificat historique.

### 0.1.5 — nouveau nom LettroScore FR

- Refonte de l'identité visible ; conservation de l'identifiant Android et du certificat de distribution. Version signée référencée par le catalogue.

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

### À vérifier / compléter (notes historiques de la version 0.1.0)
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
