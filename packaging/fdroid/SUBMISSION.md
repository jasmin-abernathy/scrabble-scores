# New app: LettroScore FR (org.lepotager.scrabblescores.fr.app)

Developer: Jasmin Lévêque (Le Potager du Web), upstream author and maintainer; requesting inclusion of the French edition, with continued maintenance.

LettroScore FR is a free, independent scorekeeper for physical French-language letter-tile board games: manual and assisted scoring, bag and rack tracking, turn corrections, game history and local saves, plus Android result sharing. It stores games locally, has no account, ads, analytics, Internet permission or Google Play Services. There is no bundled commercial dictionary; the optional external word checker opens the browser on request and copies the entered word locally first. The app has its own title and original vector icon, with references to game rules only to describe compatibility.

- Source: https://github.com/jasmin-abernathy/scrabble-scores
- Licence: MIT.
- Updated candidate: version 0.1.6 (versionCode 7); exact source commit: e3fea708474d4498a2dce2963c8e752d4ca810cf
- Existing RFP: https://gitlab.com/fdroid/rfp/-/work_items/5010
- Clipboard improvement: on explicit user action, the entered word is copied locally before opening the external checker. No proprietary lexicon or Internet permission is added.
- Upstream Android build: https://github.com/jasmin-abernathy/scrabble-scores/actions/runs/49249972545 ; mobile interface tests: https://github.com/jasmin-abernathy/scrabble-scores/actions/runs/49249972607 ; 39 French core tests passed.
- Application ID retained from the previously distributed French APK: org.lepotager.scrabblescores.fr.app; English edition is separate and not part of this request.
- Build: use JDK 17, Gradle 8.9, Android SDK 35 and Node.js only to generate local JS assets from source; no npm install is needed. The Android application declares no third-party library dependencies.
- Upstream Fastlane FR and fallback EN metadata, original icon, change log and privacy documentation are included. The English fallback description explicitly describes the French edition.
- Maturity: GitHub source history begins 12 December 2026. The developer and one independent real-world tester report having used and approved the prior 0.1.4 APK; 0.1.5 changed visible branding/version and packaging; 0.1.6 adds the clipboard convenience feature. We respectfully request consideration under the exception to the three-month public-development guideline for demonstrated users; this is not a claim of automatic eligibility.
- No reproducible-build claim; F-Droid should sign its own APK. The upstream developer's previously signed APK is not an input to the build.

Validation checklist to complete before opening the MR:
- [ ] Confirm the upstream preflight Android Gradle CI on the candidate; attach its run URL.
- [ ] Run fdroid readmeta, fdroid lint org.lepotager.scrabblescores.fr.app, fdroid build org.lepotager.scrabblescores.fr.app; report factual results (not merely Gradle compilation).
- [ ] Prefer a fixed release tag when available; the recipe pins the exact source commit. Auto-update is manual initially until language-specific immutable tags are created.
- [ ] Provide genuine screenshots if requested by reviewers.
- [ ] Open a MR to fdroid/fdroiddata with metadata/org.lepotager.scrabblescores.fr.app.yml.

Do not describe LettroScore as available on F-Droid before the official catalogue includes it.
