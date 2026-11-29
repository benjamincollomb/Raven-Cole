# Raven Cole — site officiel

## Publication gratuite
1. Créer un dépôt GitHub public (par exemple raven-cole).
2. Décompresser le ZIP et déposer son contenu à la racine du dépôt (index.html doit être à la racine).
3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
4. Ouvrir l'adresse affichée par GitHub Pages.

## Modifier le contenu
Dans GitHub, ouvrir un fichier JSON, cliquer sur le crayon, modifier le JSON puis Commit changes. Les couvertures et portraits vont à la racine ; indiquer leur chemin relatif dans les JSON. Les contenus initiaux sont des exemples à valider. Les ISBN, dates, achats et progressions inconnus restent vides. Ajouter un roman en dupliquant un objet de romans.json avec un id unique. Les actualités utilisent titre, date (AAAA-MM-JJ), texte. Les achats et réseaux utilisent nom, url. La progression est un nombre de 0 à 100 ou null.

## Contact
Créer un formulaire Formspree et copier son URL https://formspree.io/f/... dans contact.json (champ formspree). Le bouton reste désactivé tant que ce champ est vide. Aucun secret dans le dépôt. Les modifications sont sécurisées par le compte GitHub ; pas d'administration publique séparée.

## Test local
Depuis le dossier, exécuter python -m http.server 8000 puis ouvrir http://localhost:8000. Ne pas ouvrir directement les fichiers HTML (le chargement JSON peut être bloqué).

## Notes
Décor original généré pour le site. Couvertures provisoires textuelles, aucun portrait inventé. Polices Google facultatives (police locale de secours). Pas de son automatique ni de piste audio incluse. Les zones interactives suivent les proportions fixes de l'image, et le menu reste accessible sur mobile.

## Version mobile
Menu tactile, bureau interactif et raccourcis sur smartphone (jusqu’à 800 px). Les fichiers restent tous à la racine du dépôt.

## Animations immersives
Les liens du bureau déclenchent une transition animée. Le bouton Passer et les préférences de réduction des animations permettent de naviguer directement.
