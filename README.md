# Raven Cole — installation V6

## 1. Supabase
1. Ouvrir le projet Supabase. Authentication > Users > Add user : créer le compte auteur, confirmer son adresse si nécessaire. Désactiver les inscriptions publiques dans les paramètres Auth.
2. SQL Editor > New query : coller le contenu de `installation.sql`. Remplacer REMPlACER@EXEMPLE.COM (orthographe exacte dans le fichier : REMPLACER@EXEMPLE.COM) par l'adresse du compte auteur. Run. Vérifier que `raven_admins` contient bien l'identifiant du compte.
3. Dans Connect ou Settings > API Keys, récupérer Project URL et la clé publishable (ou anon legacy). Modifier `config.js` : `window.RAVEN_CONFIG = { url: 'https://xxx.supabase.co', key: 'sb_publishable_xxx' };`. Ne jamais utiliser service_role ou une clé secret.

## 2. GitHub Pages
Décompresser le ZIP et remplacer les fichiers à la racine du dépôt. Ne pas déposer `installation.sql`, `raven-upload.ts` ni ce guide si vous ne souhaitez pas les rendre publics. Tous les autres fichiers doivent rester à la racine. Pages : main / root. Attendre le déploiement et actualiser. Sans configuration Supabase, le site public utilise les JSON d'origine. Après configuration, il utilise exclusivement Supabase.

## 3. Espace auteur
Le lien Espace auteur est en bas du site. Connectez-vous avec le compte créé dans Supabase. Ajoutez, modifiez ou supprimez les romans, projets, actualités ; enregistrez le profil et les coordonnées. Chaque enregistrement est immédiatement public. Ne stockez aucune information privée dans ces formulaires. Les modifications du même onglet par plusieurs sessions peuvent s'écraser : utiliser une seule session d'édition à la fois. La médiathèque enregistre les liens publics, pas les fichiers eux-mêmes. Supprimer un lien ne supprime pas le fichier FiveManage.

## 4. Portrait et images FiveManage
Méthode simple : envoyez vos images dans votre compte FiveManage, copiez leur URL HTTPS et collez-la dans le champ correspondant. Mon profil > URL du portrait > Enregistrer : le portrait apparaît aussi dans le cadre du bureau. Aucun changement du visage.

Téléversement intégré facultatif : dans Supabase > Edge Functions, créer la fonction `raven-upload` et coller le contenu de `raven-upload.ts` dans index.ts. Dans les secrets Edge Functions ajouter FIVEMANAGE_API_KEY avec une clé permettant les envois de fichiers. Déployer. Si la vérification JWT de la passerelle est incompatible avec la signature du projet, la désactiver uniquement pour cette fonction : son code vérifie lui-même le jeton auprès d'Auth et la liste des administrateurs avant tout envoi. Ne jamais mettre la clé FiveManage dans GitHub. Images JPEG, PNG, WebP, 5 Mo maximum. Si l'API refuse ou renvoie un format inattendu, utiliser la méthode du lien manuel.

## 5. Vérifications
Tester en navigation privée que les romans sont visibles mais que l'administration demande une connexion. Ajouter un roman test, actualiser la bibliothèque, puis supprimer le test. Tester le portrait sur ordinateur et téléphone. Le formulaire de contact nécessite toujours une URL Formspree valide. Les animations sont des transitions CSS avec rapprochement photographique, pas un rendu 3D complet.
