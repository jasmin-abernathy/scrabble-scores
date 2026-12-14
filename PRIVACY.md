# Confidentialité — LettroScore FR

LettroScore FR est un compteur local pour parties physiques de jeux de lettres. Aucun compte, publicité, traceur ni permission Internet n'est déclaré dans le manifeste Android. L'application charge ses ressources locales et bloque les chargements réseau de sa WebView.

Les parties, scores, noms ou pseudonymes, profils et réglages sont conservés dans le stockage privé local de la WebView Android (localStorage). Les lexiques personnels importés sont conservés localement dans IndexedDB. La sauvegarde Android de l'application est désactivée. Les données ne sont pas synchronisées vers un serveur de l'auteur. La désinstallation ou l'effacement des données Android peut supprimer les parties et réglages.

Le vérificateur de mots externe et le lien de soutien Revolut ouvrent le navigateur uniquement sur action de l'utilisateur ; ces sites appliquent leurs propres conditions. L'application n'envoie pas automatiquement le mot saisi ni les données d'une partie à ces sites. À partir de la version 0.1.6, si un mot est saisi et que l'utilisateur appuie sur le bouton de copie et d'ouverture du vérificateur, ce mot est placé dans le presse-papiers Android avant l'ouverture du navigateur. Le mot n'est transmis au service externe que lorsque l'utilisateur le colle et l'y soumet ; les réglages du système peuvent rendre le contenu du presse-papiers accessible à d'autres applications autorisées. Le partage des résultats utilise la feuille de partage Android, sur action explicite. Un fichier de mots TXT importé localement est lu à la demande ; aucun dictionnaire tiers n'est fourni dans le paquet.

Contact et signalement de problèmes : https://github.com/jasmin-abernathy/scrabble-scores/issues (ne pas y publier de données de parties réelles).
