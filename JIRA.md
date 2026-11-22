# Jira — DevScope v2

Epic : **DevScope v2**

Objectif : ajouter la modification, la suppression, le filtre des dépôts et le cache sans casser la version 1.

Les tickets ci-dessous sont à créer dans Jira ; Jira leur attribuera les clés. Les messages de commit suivent le format Conventional Commits.

## Tickets et sous-tâches

### Modifier un candidat (PUT)

En tant que recruteur, je veux modifier le statut, la note (1 à 5) et le commentaire d'un candidat dans une fenêtre, et voir la carte se mettre à jour sans recharger la page.

- Ajouter `updateCandidate()` dans `js/api.js` (PUT, `JSON.stringify`, `Content-Type: application/json`).
- Créer la fenêtre de modification et mettre à jour la carte sans rechargement.
- Désactiver les boutons pendant l'envoi et afficher les erreurs.

### Supprimer un candidat (DELETE)

En tant que recruteur, je veux supprimer un candidat après une confirmation, et le voir disparaître de la liste et du compteur.

- Ajouter `deleteCandidate()` dans `js/api.js` (DELETE).
- Ajouter la confirmation, le retrait de la carte et la mise à jour du compteur.
- Gérer les cas candidat introuvable (404) et erreur réseau.

### Rechercher et filtrer les dépôts

En tant que recruteur, je veux rechercher un dépôt par son nom et filtrer les dépôts par langage (les deux ensemble), avec un message quand aucun dépôt ne correspond.

- Ajouter le champ de recherche par nom au-dessus des dépôts.
- Ajouter la liste déroulante des langages, remplie à partir des dépôts chargés.
- Filtrer côté navigateur avec `filter` et afficher le message « aucun résultat ».

### Mettre en cache les profils

En tant que recruteur, je veux qu'un profil consulté il y a moins de 10 minutes s'affiche immédiatement, sans nouvelle requête vers GitHub.

- Créer `js/cache.js` (lecture, écriture, vérification de la durée avec `JSON.stringify` / `JSON.parse`).
- Charger le profil et les dépôts en parallèle avec `Promise.all`, puis enregistrer le résultat dans le cache.
- Afficher le profil depuis le cache et laisser « Réessayer » forcer le réseau.

### États de l'interface

En tant que recruteur, je veux que les boutons soient désactivés pendant une action et voir un message clair en cas d'échec.

- Centraliser les états de chargement, d'erreur et de message dans `js/states.js`.
- Désactiver les boutons de la carte et de la fenêtre pendant un `PUT` ou un `DELETE`.
- Afficher « candidat introuvable » et « erreur réseau » sans bloquer la page.

### Organisation du projet

En tant que développeur, je veux marquer la version 1 avec un tag Git, planifier la version 2 dans une epic Jira et ranger la configuration et le cache dans des modules dédiés.

- Taguer la version 1 (`v1.0.0`).
- Créer `js/config.js` (API, statuts, durée du cache).
- Créer l'epic Jira et les tickets.
- Mettre à jour le README et taguer la version 2 (`v2.0.0`).

## BONUS

À faire seulement quand tous les tickets obligatoires fonctionnent.

- Onglets de filtre par statut et nombre de candidats par statut (`reduce`). **Fait.**
- Annuler une suppression pendant 5 secondes (`setTimeout` / `clearTimeout`).
- Page `comparer.html?u1=...&u2=...` avec deux profils chargés avec `Promise.all`.
- Statistiques d'un profil : total des étoiles, langage le plus utilisé, répartition en barres.
- Tri des dépôts (étoiles, date, nom) et pagination par 6.
- Réécrire les requêtes avec Axios et une instance `axios.create`.

## Messages de commit utilisés

```text
feat(config): centraliser les API, les statuts et le cache
feat(utils): ajouter les statuts et les notes
style(search): alléger le module de recherche
feat(api): ajouter PUT et DELETE pour les candidats
feat(ui): centraliser les états d'interface
feat(cache): mettre les profils en cache dix minutes
feat(profil): ajouter la recherche et le filtre des dépôts
feat(profil): filtrer les dépôts et utiliser le cache
feat(shortlist): modifier et supprimer un candidat
feat(shortlist): finaliser les actions et les onglets
docs: documenter la v2 et planifier Jira
```

## Suivi proposé

- **Jour 1** — Tag `v1.0.0`, epic Jira, recherche et filtre des dépôts.
- **Jour 2** — `updateCandidate()`, fenêtre de modification, boutons désactivés.
- **Jour 3** — `deleteCandidate()`, confirmation, `cache.js`, `Promise.all`.
- **Jour 4** — Tests des erreurs, README, déploiement GitHub Pages, Jira à jour.
