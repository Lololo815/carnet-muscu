# Carnet muscu foot

Site perso d'entraînement (programme v3, échauffements, suivi des charges, mode avec/sans match).

- Racine (`index.html`, icônes, manifest) : le site publié (GitHub Pages). Copie identique dans `docs/` pour que le site marche quel que soit le dossier choisi dans Pages.
- `src/` : les sources. `data.js` = programme, `app.js` = page, `template.html` = mise en page. `node src/build.js` régénère `index.html`.

Les données de suivi sont stockées dans le navigateur (localStorage). Bouton de sauvegarde/restauration dans l'onglet Historique.
