# LettroScore FR — candidature F-Droid

Statut : [demande d'inclusion #5010](https://gitlab.com/fdroid/rfp/-/work_items/5010) déposée ; la recette mise à jour propose FR 0.1.6, en attente d'examen F-Droid.

- Édition : française uniquement. LettroScore est le nouveau nom commun destiné aux déclinaisons linguistiques. L'édition anglaise est rebaptisée séparément et ne fait pas partie de cette candidature.
- Application ID historique : `org.lepotager.scrabblescores.fr.app`. Conservé pour la continuité des mises à jour sur le canal direct. Le nom visible, le libellé Android et la fiche changent en LettroScore FR.
- Candidat 0.1.6 / versionCode 7, issu de la version 0.1.4 validée en usage réel par le développeur et une seconde personne. Le code public date du 12 décembre 2026 ; l'exception au critère de trois mois est à demander aux mainteneurs, sans présumer leur accord.
- Licence MIT, code source public. Aucune dépendance Android de bibliothèque, aucun SDK publicitaire ou Google Play Services, aucune permission Internet. Conteneur WebView local, fonctions Android de partage et sélection de fichier.
- L'icône Fastlane est un rendu PNG 512 × 512 de l'icône vectorielle Android existante ; ce n'est pas un logo officiel de jeu. Aucun lexique commercial fourni. Le terme Scrabble est employé uniquement pour désigner la compatibilité et les références de règles, sans revendiquer d'affiliation ni de licence de marque.
- Politique de confidentialité : [PRIVACY.md](../PRIVACY.md). Lien de soutien volontaire vérifié par l'auteur dans le README.

## Mise à jour de la candidature : FR 0.1.6

FR 0.1.6 (versionCode 7) corrige la double saisie : le bouton explicite copie le mot puis ouvre le site officiel, sans permission Internet ni interrogation automatique du lexique. Le contrôle ODS a été effectué le 14/12/2026 : ODS 9 reste la référence ; ODS 10 annoncé pour juin 2027, applicable au 01/01/2028. Aucun lexique tiers intégré. La recette est désormais épinglée au commit exact `e3fea708474d4498a2dce2963c8e752d4ca810cf`. [Compilation Android](https://github.com/jasmin-abernathy/scrabble-scores/actions/runs/49249972545) et [tests d'interface](https://github.com/jasmin-abernathy/scrabble-scores/actions/runs/49249972607) réussis ; 39 tests unitaires FR. APK de distribution directe signée et vérifiée avec le certificat historique. F-Droid reconstruira et signera son propre APK ; aucune affirmation de build reproductible ou de validation par F-Droid.

## Build de référence

JDK 17, Gradle 8.9, SDK Android 35, Node.js (script standard sans npm ni dépendance externe).
```sh
node --test core/*.test.mjs
node scripts/build.mjs --android
node --check web/bundle.js
gradle -p android :app:lintRelease :app:assembleRelease
```
Le résultat est `android/app/build/outputs/apk/release/app-release-unsigned.apk`. Le workflow de prévalidation vérifie le build non signé, le package, le versionCode et l'absence d'autorisations Android. Il ne constitue pas une validation F-Droid. Les captures de fiche devront provenir de l'application réelle, pas d'une maquette. Le PNG est fourni dans les locales FR et EN ; la description EN précise que cette édition est en français.

## Contrôle du lexique avant chaque publication FR (obligatoire)

Avant chaque nouvelle version de LettroScore FR (APK directe ou F-Droid), effectuer une revue de l'édition en vigueur et des annonces officielles :

- [FISF — questions-réponses ODS](https://fisf.net/lofficiel-du-scrabble/questions-reponses/) et [nouveautés](https://fisf.net/lofficiel-du-scrabble/grandes-nouveautes-de-lofficiel-du-scrabble/) : dates d'entrée en vigueur, ajouts, suppressions, éventuels errata.
- [FFSc — vérificateur officiel](https://www.ffscrabble.fr/verificateur-de-mots/) et [actualité ODS 9](https://ffsc.fr/actualites.php?id=16165) : vérifier la référence et le fonctionnement du lien.
- Consigner dans les notes de publication la date du contrôle, l'édition applicable, les liens vérifiés et les changements nécessaires. Si une source est indisponible, ne pas considérer le contrôle comme effectué.
- Adapter les textes, références et tests lorsque l'édition ou le règlement évolue, sans anticiper la date d'entrée en vigueur. Au 14/12/2026, ODS 9 est en vigueur ; l'ODS 10 est annoncé pour juin 2027 et applicable en compétition à partir du 01/01/2028.
- Aucun téléchargement, intégration ou synchronisation d'une liste officielle ou dérivée de l'ODS dans les sources, APK, ressources ou serveur de distribution sans licence écrite couvrant explicitement la redistribution publique, y compris le dépôt libre et F-Droid. Un téléchargement public ou un accès gratuit ne constitue pas une licence de redistribution.
- Si une source lexicale compatible est autorisée ultérieurement, archiver sa licence, sa provenance, son millésime et sa somme SHA-256, comparer les ajouts ET suppressions à la version précédente, contrôler le résultat puis inclure un instantané versionné dans la prochaine release. La compilation F-Droid ne doit pas dépendre du téléchargement en direct d'un lexique.
- Tant qu'aucun lexique officiel librement redistribuable n'est identifié, conserver le vérificateur externe et l'import local volontaire d'un fichier dont l'utilisateur est autorisé à disposer. Ne pas présenter une liste personnelle ou non officielle comme conforme à l'ODS.

Ce contrôle est une étape manuelle du processus de publication, distincte du build automatisé. Il ne nécessite pas de nouvelle version de l'application lors d'une simple revue documentaire.

## Soumission

Copier la recette `packaging/fdroid/org.lepotager.scrabblescores.fr.app.yml` dans un fork de `fdroid/fdroiddata`, sous `metadata/org.lepotager.scrabblescores.fr.app.yml`. Elle est liée à un commit exact, pas à une branche mobile. Lire [le guide officiel](https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/) et [la politique d'inclusion](https://f-droid.org/docs/Inclusion_Policy/).

Exécuter `fdroid readmeta`, `fdroid lint org.lepotager.scrabblescores.fr.app` et `fdroid build org.lepotager.scrabblescores.fr.app`. Lancer une Merge Request vers `fdroid/fdroiddata`. L'absence de tag immuable et l'activation des mises à jour automatiques devront être traitées avec les mainteneurs ; le suivi est manuel pour la première recette afin d'éviter de confondre les éditions linguistiques. Pour les futures versions, utiliser des tags fixes FR distincts de ceux de l'édition EN.

F-Droid signe par défaut son APK. Elle ne remplace pas une installation signée avec une autre clé sans désinstallation (risque de perte de données locales). Ne pas supprimer une installation existante sans avoir vérifié les conséquences ; aucune clé privée n'est nécessaire ni ne doit être fournie à F-Droid. Un mode reproductible avec signature amont exigerait une vérification supplémentaire distincte.
