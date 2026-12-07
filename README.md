# The Lazy Dog — code des animations Webflow (v5)

Repartie de zéro le 7 décembre 2026 pour la nouvelle maquette Figma « Homepage » (node 107:248).
La mise en page est entièrement dans le Designer Webflow (classes natives `lz-*`) ; ce repo ne contient que
les animations et les états que le Designer ne sait pas exprimer. Le tout est servi par jsDelivr.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/core.js` | GSAP + ScrollTrigger + SplitText, scroll fluide Lenis, helpers |
| `src/modules/intro.js` | Entrée de page : logotype lettre par lettre, accroche ligne par ligne, navigation, infos, vignette showreel ; parallax du logotype |
| `src/modules/header.js` | En-tête masqué au scroll vers le bas, clair sur les sections sombres (`data-lz-dark`), ancres en scroll fluide, l'œil suit le curseur |
| `src/modules/cursor.js` | Pastille « + VOIR » au survol des éléments `data-lz-cursor="Libellé"` |
| `src/modules/projects.js` | Projets façon iverson.inc : titre collé, image qui monte, grandit et passe par-dessus ; parallax et zoom au survol |
| `src/modules/services.js` | Bande sombre qui glisse vers le service survolé, nom en grand italique, description qui change |
| `src/modules/reveals.js` | Apparitions par attributs (voir plus bas) |
| `src/modules/footer.js` | Bandeau clients sans fin (scroll = accélère, glisser = élan), logotype géant |
| `src/modules/gestures.js` | Sticker à décoller et lancer, boutons magnétiques |
| `src/modules/legacy.js` | Neutralise l'ancien code resté dans les réglages Webflow |
| `src/home.css` | États de départ, curseur, états actifs des services, survols |

`dist/home.min.js` et `dist/home.min.css` sont générés par `npm run build`.

## Dans Webflow

Le code est chargé par deux embeds de la page d'accueil (classe `lz-code`, masqués), parce que l'API
n'a pas accès aux réglages « Custom code » de la page :

- **premier enfant de `.lz-page`** : pose `html.lz-js` (états de départ masqués), filet de sécurité
  (`html.lz-fallback` si le script ne répond pas en 3,5 s) et lien vers `dist/home.min.css` ;
- **dernier enfant de `.lz-page`** : `<script src=".../dist/home.min.js">`.

Les deux liens pointent sur un hash de commit jsDelivr :
`https://cdn.jsdelivr.net/gh/Cetezer44/thelazydog-webflow-custom-code@<COMMIT>/dist/home.min.css` (et `.js`).

À supprimer à la main dans Webflow (ancien code, encore présent) : Page d'accueil → Settings → Custom code
(Head **et** Before `</body>`), et Site settings → Custom code → Footer. En attendant, `legacy.js` neutralise
l'ancien Lenis et les anciens curseurs, et `home.css` rétablit le fond de la maquette.

## Attributs

- `data-lz-hero` : section du haut (gérée par `intro.js`).
- `data-lz-lines` : texte révélé ligne par ligne. `data-lz-words` : texte qui s'allume mot à mot au scroll.
- `data-lz-fade` : fondu + glissement. `data-lz-stagger` : enfants en cascade.
- `data-lz-reveal` : photo révélée par un masque. `data-lz-rule` : filet tracé ; `data-lz-pop` (frère) apparaît ensuite.
- `data-lz-project` : un bloc projet (`.lz-project__title` + `.lz-project__media`).
- `data-lz-services` + `data-lz-service` (`data-desc`, `data-img` facultatif pour changer l'image), `data-lz-band`, `data-lz-svc-media`, `data-lz-svc-desc`.
- `data-lz-cursor="Voir"` : pastille curseur. `data-lz-magnet` : bouton magnétique. `data-lz-sticker` : sticker à lancer.
- `data-lz-dark` : section sombre (en-tête en clair). `data-lz-marquee` + `data-lz-track` : bandeau clients. `data-lz-bigword` : logotype du footer.

Mouvement réduit (`prefers-reduced-motion`) : pas de scroll fluide, pas de déplacements, tout est affiché d'emblée.

## Modifier

1. Modifier `src/`, puis `npm install` (une fois) et `npm run build`.
2. Commit + push, puis remplacer `<COMMIT>` par le nouveau hash dans les deux embeds `lz-code` et publier.
   On évite `@branche` en production (jsDelivr la garde en cache jusqu'à 12 h).
