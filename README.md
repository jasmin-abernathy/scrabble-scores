# Scrabble Scores (nom de travail)

Application Android indépendante de comptage pour les parties physiques de Scrabble francophone. Hors ligne, sans compte ni publicité. Interface à définir avec Jasmin à partir de captures de référence, sans reprendre le code ou les ressources propriétaires.

## Références
- [ODS, mots autorisés (FFSc)](https://www.ffsc.fr/initiation.php?page=mots-autorises) : ODS 9 en vigueur depuis janvier 2024.
- [Règlements classiques FFSc](https://www.ffsc.fr/classique.php?page=reglements) : version du 1er septembre 2026.

Aucun lexique ODS redistribué sans autorisation. Le comptage ne dépend pas d'un dictionnaire.

## V1
- 2 à 4 joueurs, historique modifiable, sauvegarde locale.
- Saisie des mots, distinction des jetons nouvellement posés et déjà présents, jokers et multiplicateurs.
- Inventaire des 102 jetons invisible pendant le jeu, recalculé après correction.
- Fin du jeu : répartir les jetons non posés entre chevalets et sac, vérifier la cohérence, calculer les ajustements et le classement.
- Partie bloquée : déduire les chevalets sans bonus. Chevalet vidé et sac vide : transférer les points des autres chevalets au joueur qui termine.

Architecture Android et licence à confirmer. Le moteur initial est indépendant de l'interface. Pas encore d'APK.
