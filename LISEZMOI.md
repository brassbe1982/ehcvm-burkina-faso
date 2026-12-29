# Site EHCVM Burkina Faso

Site Quarto bilingue (français par défaut, anglais au choix).

## Voir le site

- Sans rien installer : ouvrir `_site/index.html`. La recherche du menu ne fonctionne que si le site est servi (ligne suivante).
- Dans RStudio ou Positron : ouvrir le dossier `ehcvm-website`, puis `quarto preview` dans le terminal, ou `quarto::quarto_preview()` dans R.
- Refaire toutes les pages : `quarto render`. Aucun code R n'est exécuté ; Quarto suffit. Testé avec Quarto 1.10.18.

### Si le rendu s'arrête sur « utimeSync »

Sous Windows, un autre programme (souvent l'antivirus ou l'indexation) peut ouvrir un fichier que Quarto vient de copier. Le script `_scripts/copier-fichiers.ts`, lancé avant chaque rendu, copie les fichiers du site et recommence si l'un d'eux est occupé. Si le message revient quand même, lancer :

    quarto render --no-clean

Cette commande garde ce qui est déjà dans `_site` et reprend la copie là où elle s'est arrêtée.

## Afficher la plateforme Shiny

Un seul endroit à changer, `data/plateforme.js` :

    window.EHCVM_PLATEFORME = { url: "https://adresse-de-la-plateforme", version: "13.2" };

Puis `quarto render`. Tant que `url` est vide, la page affiche « Bientôt en ligne ». L'adresse doit commencer par `https://` et le serveur doit autoriser l'affichage dans une autre page (en-têtes `X-Frame-Options` et `Content-Security-Policy`) ; sinon le lien « Ouvrir dans un nouvel onglet » reste utilisable.

## Où se trouve quoi

| Dossier | Contenu |
|---|---|
| `index.qmd`, `enquete/`, `chiffres/`, `donnees/`, `publications/`, `plateforme/`, `insd/`, `a-propos/` | Une page par dossier. Chaque texte est écrit deux fois : `<span class="fr">` et `<span class="en">` |
| `essais/1a`, `1b`, `1c`, `2`, `3` | `index.qmd` en français, `en.qmd` en anglais, figures |
| `data/` | Lien de la plateforme, chiffres clés, tableaux du portail (JS et CSV) |
| `_includes/` | Choix de la langue, bandeau « site indépendant », formules |
| `_scripts/` | Copie des fichiers avant le rendu |
| `assets/` | Couleurs, polices, graphiques, MathJax |

Dans les essais, garder les mêmes identifiants de titres (`{#...}`) dans les deux langues : le bouton de langue ramène ainsi à la même section.

## Mettre le site en ligne avec GitHub Pages

Dépôt : https://github.com/brassbe1982/ehcvm-burkina-faso
Adresse prévue : https://brassbe1982.github.io/ehcvm-burkina-faso/

1. Rendre le dépôt public : Settings > General > Danger Zone > Change repository visibility.
2. Settings > Pages > Build and deployment > Source : **GitHub Actions**.
3. Onglet Actions > « Publier le site » > **Run workflow**. Le site est en ligne après quelques minutes.

Ensuite, chaque `git push` met le site à jour. Pour relier une première fois ce dossier au dépôt, dans le terminal de RStudio ou de Positron :

    git init -b main
    git remote add origin https://github.com/brassbe1982/ehcvm-burkina-faso.git
    git fetch origin
    git reset origin/main
    git branch -u origin/main

Puis, à chaque changement : `git add .`, `git commit -m "..."`, `git push`. Le fichier `.gitignore` garde hors de GitHub `A_VALIDER.md`, les archives zip et les fichiers de l'enquête.

Pour une autre adresse, remplacer `https://brassbe1982.github.io/ehcvm-burkina-faso/` partout dans `_quarto.yml`, `robots.txt`, `404.qmd`, `index.qmd`, `donnees/index.qmd` et `essais/*/*.qmd`.

## Moteurs de recherche

Les pages peuvent être indexées et ont une description, une adresse de référence, un plan du site (`sitemap.xml`) et, pour les essais, les informations lues par Google Scholar. Aucun réglage ne garantit l'indexation. Pour l'accélérer, une fois le site en ligne :

1. Ouvrir https://search.google.com/search-console et ajouter la propriété « Préfixe de l'URL » avec l'adresse du site.
2. Choisir la validation par balise HTML et coller la balise dans `_includes/lang-init.html`, puis `git push`.
3. Dans Sitemaps, envoyer `sitemap.xml`.

Bing propose la même chose sur https://www.bing.com/webmasters et peut importer la propriété depuis Google.

Ne jamais ajouter au dossier les fichiers de ménages ou d'individus de l'enquête : ils contiennent des positions GPS.
