# Contributing / Contribuer à LettroScore

Original project / Projet original : **Jasmin Lévêque (Le Potager du Web)** · [MIT](LICENSE)

## Français

- Pour des corrections de l'édition française, partir de `main` ; pour l'édition anglaise, partir de `edition-en`. Le [guide de localisation](docs/LOCALIZATION.md) explique comment créer une édition autonome dans une nouvelle langue.
- Décrire le problème, la langue, les modifications proposées et les tests effectués. Les tests ne doivent contenir que des données fictives.
- Avant une contribution : `node --test core/*.test.mjs`, `node scripts/build.mjs` ; tester le parcours mobile si l'interface change. Pour un build Android : `node scripts/build.mjs --android`, puis `gradle -p android assembleRelease`.
- Ne pas inclure d'APK, de clé de signature, de mot de passe, de données personnelles ou de lexique propriétaire. Vérifier les droits de tout actif ou contenu tiers et indiquer sa provenance.
- Le projet est sous MIT : conservez la licence et le copyright d'origine dans vos copies ou adaptations. Il est recommandé de créditer le projet original dans votre README et de préciser l'auteur de vos modifications. Les contributions proposées pour inclusion doivent être compatibles avec MIT.

## English

- Base French fixes on `main` and English fixes on `edition-en`. Use the [localisation guide](docs/LOCALIZATION.md) to create a self-contained edition in a new language.
- Describe the issue, language, proposed changes and tests. Use synthetic player data only.
- Run `node --test core/*.test.mjs` and `node scripts/build.mjs`; test the mobile flow for UI changes. For Android, run `node scripts/build.mjs --android` and `gradle -p android assembleRelease`.
- Never commit APKs, signing keys, passwords, personal data or proprietary dictionaries. Verify third-party content rights and document provenance.
- The project is MIT-licensed: retain the original copyright and licence notices in copies or substantial portions. Credit the original project in your README as recommended, and identify your own changes. Contributions proposed for inclusion must be MIT-compatible.
