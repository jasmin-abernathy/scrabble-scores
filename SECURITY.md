# Security / Sécurité

Report suspected security vulnerabilities privately through the maintainer's GitHub profile: [jasmin-abernathy](https://github.com/jasmin-abernathy). Please do not include private keys, credentials or personal player data in public issues, pull requests or test fixtures.

Signatures de distribution : seules les APK signées sur le canal officiel sont des mises à jour des applications du créateur. Les clés privées de production et les mots de passe ne sont jamais fournis dans le dépôt, les workflows ou les artifacts. Les artifacts CI sont des paquets non signés à vérifier puis signer localement ; ne les installez pas comme des mises à jour officielles.

Distribution signatures: only APKs signed for the official release channel are updates to the creator's apps. Production signing keys and passwords are never distributed in Git, workflows or CI artifacts. Use your own keys for forks. The app stores games locally; only include synthetic data in tests.

Third-party word checkers and word lists are separate services/content. Do not commit unauthorised dictionary files or automate access against their terms.
