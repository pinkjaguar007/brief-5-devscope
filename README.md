# DevScope

Application web pour les recruteurs de DevScope : chercher un développeur sur GitHub, voir son profil et ses dépôts, puis garder une shortlist de candidats dans une API REST.

Projet individuel réalisé pendant la formation web de **YouCode Safi**.

## Liens

- Démo : https://pinkjaguar007.github.io/brief-5/
- Jira : lien à ajouter

## Versions

| Tag | Contenu |
| --- | --- |
| `v1.0.0` | Première version : recherche, profil, shortlist, API MockAPI |
| `v2.0.0` | Version 1 + statuts, notes, commentaires, modification, suppression, filtre des dépôts et cache |

Pour revenir à la version 1 :

```bash
git checkout v1.0.0
```

## Fonctionnalités

### Recherche (`index.html`)

- Champ « Nom d'utilisateur » et bouton « Analyser ».
- Validation avant la requête : lettres, chiffres et tirets, 1 à 39 caractères, sans tiret au début ni à la fin.
- Message d'erreur sous le champ si le nom est invalide.
- Redirection vers `profil.html?username=...`.

### Profil (`profil.html?username=...`)

- Photo, nom, login, bio, ville, date d'inscription, dépôts, abonnés et abonnements.
- Texte par défaut quand une information est vide dans l'API GitHub.
- Lien vers le profil GitHub.
- Dépôts affichés en cartes : nom, description, langage, étoiles, forks et date de mise à jour.
- **Recherche d'un dépôt par son nom** et **filtre par langage**, utilisés ensemble, côté navigateur avec `filter`.
- Message quand aucun dépôt ne correspond à la recherche.
- Message quand le profil vient du cache.
- Ajout à la shortlist sans doublon, avec un message de confirmation.
- Chargement, erreur 404, limite GitHub et erreur réseau avec bouton « Réessayer ».

### Shortlist (`shortlist.html`)

- Chargement des candidats depuis MockAPI (ou `localStorage` en mode démo).
- Nombre total de candidats.
- Recherche par nom ou login.
- Tri par nom ou par date d'ajout.
- **Statut** du candidat : À contacter, Entretien, Retenu, Refusé.
- **Note sur 5** et **commentaire** affichés sur chaque carte.
- **Onglets de filtre par statut** avec le nombre de candidats par statut (`reduce`).
- Bouton **Modifier** : fenêtre avec statut, note et commentaire, puis mise à jour de la carte sans recharger la page (`PUT`).
- Bouton **Supprimer** : confirmation, puis retrait de la liste et du compteur (`DELETE`).
- Boutons désactivés pendant une modification ou une suppression.
- Messages clairs en cas d'échec : candidat introuvable, erreur réseau.
- Message quand la shortlist est vide ou quand la recherche ne donne rien.

### Cache (`js/cache.js`)

- Le profil et ses dépôts sont enregistrés dans `localStorage`.
- Un profil consulté il y a **moins de 10 minutes** s'affiche immédiatement, sans requête vers GitHub.
- Écriture avec `JSON.stringify`, lecture avec `JSON.parse`.
- Le bouton « Réessayer » ignore le cache et refait les requêtes GitHub.
- La shortlist n'est pas mise en cache : elle est toujours relue depuis MockAPI.

## Structure

```
brief-5/
├── index.html          # page Recherche
├── profil.html         # page Profil
├── shortlist.html      # page Shortlist
├── js/
│   ├── config.js       # adresses des API, statuts, durée du cache
│   ├── api.js          # fetch, GET / POST / PUT / DELETE et gestion des erreurs
│   ├── cache.js        # lecture, écriture et vérification du cache
│   ├── utils.js        # validation, dates, textes et statuts par défaut
│   ├── states.js       # états d'interface (chargement, erreur, message)
│   ├── search.js       # page Recherche
│   ├── profil.js       # page Profil (recherche et filtre des dépôts)
│   └── shortlist.js    # page Shortlist (modification et suppression)
├── JIRA.md             # planification de la version 2
└── README.md
```

Les fichiers `config.js`, `cache.js` et `states.js` sont nouveaux en version 2. Les autres gardent les responsabilités de la version 1.

## Lancer le projet

Le projet utilise des modules ES6 (`import` / `export`), donc il faut le servir avec un serveur local. Ouvrir `index.html` directement avec `file://` ne fonctionne pas.

1. Ouvrir le dossier dans VS Code.
2. Clic droit sur `index.html` puis **Open with Live Server**.
3. Ou utiliser un serveur simple :

```bash
npx serve
```

## Configurer MockAPI

L'application fonctionne en mode démo tant que l'adresse MockAPI n'est pas configurée. Dans ce mode, la shortlist est enregistrée dans le `localStorage` du navigateur.

Pour utiliser la vraie API :

1. Créer un compte sur [mockapi.io](https://mockapi.io).
2. Créer un projet, puis une ressource nommée `candidates`.
3. Ajouter les champs :
   - `login`
   - `name`
   - `avatar_url`
   - `html_url`
   - `location`
   - `public_repos`
   - `followers`
   - `added_at`
   - `status` (À contacter, Entretien, Retenu, Refusé)
   - `rating` (entier de 1 à 5, ou 0 si non noté)
   - `comment`
4. Copier l'adresse de la collection, par exemple `https://xxxxx.mockapi.io/api/v1/candidates`.
5. Remplacer `MOCKAPI_URL` dans `js/config.js` :

```js
export const MOCKAPI_URL = "https://xxxxx.mockapi.io/api/v1/candidates"
```

Dès que l'adresse ne contient plus `VOTRE-ID`, les candidats sont lus avec un `GET`, ajoutés avec un `POST`, modifiés avec un `PUT` et supprimés avec un `DELETE`.

## Les appels API

Tous les appels passent par `request()` dans `js/api.js` :

- `fetch` avec `async` / `await` ;
- `try` / `catch` pour les erreurs réseau ;
- `response.ok` vérifié avant d'utiliser les données ;
- les codes 404, 403 et 429 sont transformés en messages clairs ;
- le `POST` et le `PUT` envoient `JSON.stringify(candidate)` avec l'en-tête `Content-Type: application/json` ;
- le `DELETE` ne renvoie pas de données (réponse 204 acceptée).

Le profil et les dépôts sont chargés en parallèle avec `Promise.all`.

Les données affichées sont créées avec `createElement` et `textContent`, jamais avec `innerHTML`.

Aucun token GitHub n'est présent dans le code. Si vous en utilisez un pour tester, ne le commitez jamais et ne le mettez pas dans le dépôt.

## Planification Jira

Le détail de l'epic, des tickets et des sous-tâches est dans [JIRA.md](JIRA.md).

Les commits suivent le format Conventional Commits, par exemple :

```bash
git commit -m "feat(shortlist): modifier et supprimer un candidat"
```

## Déploiement

Le site est statique et peut être publié sur GitHub Pages :

1. Pousser le projet sur GitHub.
2. Aller dans **Settings → Pages**.
3. Choisir la branche `main` (ou `dev` si c'est celle qui est publiée) et le dossier `/ (root)`.
4. Le site est disponible sur `https://pinkjaguar007.github.io/brief-5/`.

## Tests manuels de la version 2

1. Ouvrir un profil, vérifier le chargement, puis recharger la page : le message de cache doit apparaître et aucune requête GitHub ne doit partir.
2. Rechercher un dépôt par nom, puis filtrer par langage, puis les deux ensemble.
3. Ajouter un candidat, ouvrir **Modifier**, changer le statut, la note et le commentaire, enregistrer : la carte et les onglets se mettent à jour.
4. Cliquer sur **Supprimer**, annuler la confirmation, puis recommencer et confirmer : la carte et le compteur diminuent.
5. Couper le réseau pendant un `PUT` ou un `DELETE` : un message d'erreur clair doit apparaître et les boutons doivent redevenir actifs.

## Auteur

**Younes Wardi** — YouCode Safi

GitHub : [@pinkjaguar007](https://github.com/pinkjaguar007)
