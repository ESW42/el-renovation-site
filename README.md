# EL Rénovation Toiture Guadeloupe

Site vitrine statique (HTML, CSS, JS sans framework) de EL Rénovation Toiture, couvreur au Gosier.

- `site/` : le site prêt à servir (13 pages, images WebP, sitemap, robots).
- `_src/build.mjs` : génère toutes les pages de `site/` (textes, SEO, données structurées).

## Modifier puis régénérer

```bash
node _src/build.mjs
```

## Déploiement Vercel

Importer le dépôt dans Vercel : `vercel.json` règle tout (dossier `site`, en-têtes, cache).
Aucune dépendance à installer.

## Formulaire de devis

Sans configuration, « Envoyer ma demande » ouvre WhatsApp avec la demande déjà rédigée.
Pour recevoir les demandes par e-mail, créer un formulaire Formspree (ou Web3Forms),
puis ajouter dans Vercel la variable d'environnement `FORM_ENDPOINT` avec son adresse et redéployer.

## À compléter avant la mise en ligne

Mentions légales : SIRET, responsable de publication, assureur décennale, hébergeur (Vercel Inc.).

## Système graphique

- Typo d'affichage : Apfel Grotezk (Collletttivo, licence OFL, fichiers dans `site/fonts/`). Texte courant : police système.
- Couleurs : fond zinc `#e9eaea`, encre `#0e1a24`, un seul bleu, celui du logo (`#0069ba`), utilisé en aplat sur la bande de contact.
- Mouvement : une courbe (`cubic-bezier(.19,1,.22,1)`) et trois durées (400 / 800 / 1200 ms). Avec « réduire les animations », tout est immobile, et tout le contenu reste visible sans JavaScript.
- Signature : la comparaison avant / après, où la nouvelle couche de peinture recouvre la tôle rouillée (au glissé, et d'elle-même au défilement sur l'accueil).
