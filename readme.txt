# Rasford Barber — site web

Site vitrine statique (HTML / CSS / JS pur, aucun framework, aucune installation nécessaire).

## Contenu du dossier

```
rasford-barber/
├── index.html         Accueil
├── service.html        Services
├── reservation.html    Tarifs + formulaire de réservation (génère un ticket)
├── contact.html         Coordonnées + formulaire de contact + carte
├── css/
│   └── style.css        Fichier CSS unique, partagé par les 4 pages (couleurs, grid, animations, dark/light)
└── js/
    └── app.js            Fichier JS unique, partagé par les 4 pages : dark/light mode, menu mobile,
                           compteurs animés, révélation au scroll, logique du ticket de réservation,
                           envoi du formulaire de contact
```

Une seule feuille de style et un seul script sont chargés par chaque page — `css/style.css` et
`js/app.js`. Le script détecte lui-même les éléments présents sur la page (formulaire de
réservation, formulaire de contact, etc.) et n'active que ce qui existe sur la page en cours ;
pas besoin de fichiers séparés par page.

Garde l'arborescence telle quelle (ne renomme pas les dossiers `css/` et `js/`), les pages HTML
les appellent par ce chemin relatif.

## Ce qui est déjà fonctionnel

- **Téléphone / WhatsApp** : `+221 78 368 39 61` et `+221 76 489 61 01` — clic direct pour
  appeler ou ouvrir une conversation WhatsApp pré-remplie.
- **Instagram** : `@rashford_barber_`
- **TikTok** : `@matarrashfordcut.10`
- **Adresse** : Tivaouane Peulh, proche Apix, Sénégal (carte Google Maps intégrée dans `contact.html`)
- **Réservation** : le formulaire génère un ticket unique (numéro, prestation, date, heure,
  prix) affiché à l'écran, imprimable, et enregistré dans le navigateur du client.

## À faire avant la mise en ligne

1. **Email du salon** — remplace `contact@rasfordbarber.com` (footer + page contact) par la
   vraie adresse email si elle est différente. Recherche/remplace dans les 4 fichiers `.html`.
2. **Facebook** — aucun lien n'a été fourni, un placeholder `/rasfordbarber` est en place dans
   les 4 footers et sur la page contact. Remplace-le par la vraie page Facebook (ou retire le
   bloc si le salon n'en a pas).
3. **Formulaire de contact (obligatoire pour qu'il envoie réellement les messages)** :
   - Crée un compte gratuit sur [formspree.io](https://formspree.io) avec l'email du salon.
   - Crée un formulaire, Formspree te donne une URL type `https://formspree.io/f/xxxxabcd`.
   - Ouvre `js/app.js` et remplace `FORMSPREE_ENDPOINT` (recherche ce mot dans le fichier) par
     cette URL.
   - Tant que ce n'est pas fait, le formulaire bascule automatiquement sur l'ouverture de la
     messagerie du visiteur (mailto) en secours — donc rien n'est perdu, mais Formspree est
     plus fiable et plus pro.
4. **Prix / prestations** — tout est centralisé dans `js/app.js` (tableau `SERVICES` en haut
   du fichier). Modifie ici uniquement : ça met à jour automatiquement le tableau des tarifs ET
   le menu déroulant du formulaire de réservation. Les prix affichés sur `index.html` et
   `service.html` sont écrits en dur dans le texte (pense à les ajuster aussi si tu changes
   `js/app.js`).
5. **Devise** — actuellement en FCFA (`CURRENCY` dans `js/app.js`), à changer si besoin.

## Réservations reçues par le salon

Le ticket est généré et enregistré dans le navigateur du client (stockage local), et le client
peut l'imprimer ou le montrer à l'écran à son arrivée. Ce n'est **pas encore relié à une base
de données centrale** que le salon pourrait consulter à distance — si tu veux que chaque
réservation arrive automatiquement par email/WhatsApp au salon (ou dans un tableau de bord),
dis-le-moi, c'est une étape supplémentaire simple à ajouter.

## Mise en ligne (rappel rapide)

Le site est 100 % statique : héberge le contenu du dossier tel quel (Netlify, Vercel, hébergement
mutuel classique, etc.), pointe le domaine `rasfordbarber.com` vers l'hébergeur via les DNS, et
active le certificat SSL/HTTPS (automatique chez la plupart des hébergeurs modernes) pour que
`https://rasfordbarber.com` s'affiche dans la barre d'adresse.