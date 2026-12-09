# Carnet muscu foot

Site perso d'entraînement (programme v3, échauffements, suivi des charges, mode avec/sans match).

- `docs/` : le site publié (GitHub Pages).
- `src/` : les sources. `data.js` = programme, `app.js` = page, `template.html` = mise en page. `node src/build.js` régénère `docs/index.html`.

Les données de suivi sont stockées dans le navigateur (localStorage). Bouton de sauvegarde/restauration dans l'onglet Historique.
