# YouPub pour iPhone

[Installer YouPub dans Safari](https://pxel-studio.github.io/youpub/)

YouPub saute les passages sponsorisés sur le site mobile de YouTube. L’extension gratuite [Userscripts](https://github.com/quoid/userscripts) exécute le fichier `YouPub.user.js` dans Safari. La connexion à Google se fait sur YouTube. YouPub est indépendant de Google, YouTube et Apple.

## Fonctionnement

- Les repères de la catégorie « sponsor » de [SponsorBlock](https://sponsor.ajay.app/) sont prioritaires. Données sous licence [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).
- À défaut de repères valides, le script analyse sur l’appareil les transcriptions françaises et anglaises disponibles. La reconnaissance de texte à l’écran dépend des capacités du navigateur et des autorisations de lecture de la vidéo.
- Certaines annonces peuvent rester visibles. Le script ne fonctionne pas dans l’app YouTube. Les Shorts et les directs ne sont pas pris en charge pour le saut des collaborations.

Sur `fr.borntobefuck.com`, le bouton « YouPub actif » permet de désactiver le filtrage sur ce site. Quand le lecteur est déjà intégré à la page, YouPub masque l’annonce et le compteur de clics sans ouvrir les liens publicitaires. La vérification d’âge reste en place. Ce module fonctionne localement, sans contacter SponsorBlock.

## Données

Le site d’installation est hébergé sur GitHub Pages. Il ne contient aucun outil de suivi. Les réglages sont conservés dans le navigateur. Les requêtes à SponsorBlock contiennent uniquement les quatre premiers caractères de l’empreinte SHA‑256 de l’identifiant vidéo. L’hébergeur et SponsorBlock voient l’adresse IP lors des requêtes. Les fichiers de reconnaissance de texte sont chargés depuis ce dépôt sans référence à la vidéo. Aucune image ni transcription n’est transmise à un service d’analyse.

Le moteur de reconnaissance de caractères et ses modèles sont distribués avec leur [licence](ocr/LICENSE) et leurs [crédits](ocr/NOTICE). Le fichier vision.js est exécuté dans un worker local après vérification de son empreinte.

Pour désactiver YouPub, ouvre Userscripts dans le menu de Safari sur YouTube et désactive le script. Actualise ensuite la page.
