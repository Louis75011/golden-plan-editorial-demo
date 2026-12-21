# golden-plan-editorial-demo

**Démo en ligne : https://golden-plan-editorial-demo.vercel.app**

> **Démonstrateur - données fictives.** Clients et article d'exemple sont inventés. Aucune clé d'API, aucun appel réseau sortant, aucune publication réelle.

Un seul parcours : un article devient quatre publications (LinkedIn, X, Facebook, Instagram) dans la voix d'un client, puis passe par un calendrier et une validation humaine.

## Déroulé de démonstration (3 minutes)

1. Coller un article (ou garder l'exemple).
2. Choisir un client et changer un réglage de sa fiche de voix : ton, longueur, mots bannis. Les textes suivent aussitôt.
3. Ajouter au calendrier : quatre brouillons sur quatre jours.
4. Dans la carte de validation façon Telegram, corriger ou valider (○ Brouillon, ! À corriger, ✓ Validé).
5. Exporter le plan en CSV.

## Ce qu'il faut savoir

- La déclinaison suit des **règles** (phrases clés et gabarits), sans modèle d'IA.
- Aucun hashtag dans les textes, tiret court uniquement.
- Un texte modifié après validation repasse en brouillon.
- La carte Telegram est une simulation : aucun message n'est envoyé.
- Le CSV utilise le point-virgule, un BOM UTF-8 et neutralise les formules.
- La saisie est conservée dans le navigateur (`localStorage`). « Réinitialiser » efface tout : à faire avant la démonstration.

## Développement

```bash
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm build
```

Vite, React, TypeScript, Tailwind CSS, Vitest, oxlint. Polices Barlow auto-hébergées. `noindex`, `robots.txt` et en-tête `X-Robots-Tag: noindex, nofollow`.

---

Démonstrateur réalisé par [Arx Systema](https://www.arx-systema.fr).
