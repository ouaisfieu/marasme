# Marasme

**Chronique sourcée d'une crise belge.** Un site statique (JAMstack, [Eleventy](https://www.11ty.dev/)) sur la crise budgétaire et politique du gouvernement fédéral « Arizona » (novembre 2026) : état des lieux, chronologie, fiches des acteurs, carte des relations, coulisses, chiffres et scénarios.

Chaque fait est relié à sa source. Les analyses sont signalées comme telles.

## Principes

- **Anonyme et sans pistage** : aucun cookie, aucune mesure d'audience, aucune ressource externe (polices, scripts, images). Les liens vers la presse sont en `noreferrer`.
- **Sourcé** : toutes les données se trouvent dans `src/_data/*.json`, et chaque entrée référence des identifiants de `sources.json`.
- **Critique envers tous les camps** : faits et opinions sont séparés visuellement.

## Structure

```
src/
  _data/            ← le contenu (à éditer)
    site.json       ← titre, date de mise à jour, échéances des comptes à rebours
    sources.json    ← bibliographie (id, média, date, titre, url)
    chrono.json     ← chronologie
    acteurs.json    ← fiches des acteurs
    relations.json  ← liens entre acteurs (tension, alliance, ambigu, pression)
    citations.json  ← mur des petites phrases (citations courtes)
    chiffres.json   ← macroéconomie, surenchère, sondages
    scenarios.json  ← scénarios de sortie de crise
    partis.json     ← sièges à la Chambre
    glossaire.json, divergences.json
  _includes/        ← gabarits
  assets/           ← CSS et petits scripts (comptes à rebours, carte des relations)
  *.njk             ← pages
```

## Mettre à jour

1. Ajouter la source dans `sources.json`.
2. Ajouter l'événement dans `chrono.json` (et, si besoin, une citation, une relation ou une modification de fiche).
3. Mettre à jour `miseAJour` dans `site.json`.
4. Pousser sur `main` : GitHub Actions reconstruit et publie le site.

## Développement local

```bash
npm install
PATH_PREFIX=/ npm run serve   # http://localhost:8080
```

## Publication

Le workflow `.github/workflows/pages.yml` construit le site et le publie sur GitHub Pages. Dans les réglages du dépôt, sous *Settings → Pages → Source*, il faut choisir **GitHub Actions**.

## Licence

Contenu éditorial sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Les citations de presse sont courtes, attribuées et reproduites à titre d'information.
