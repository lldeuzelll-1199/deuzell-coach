# DEUZELL — App web coach

App web pour piloter les clients de l'app mobile athlète (`../deuzell-app`) :
liste des clients, fiche individuelle (programme par catégorie, planning,
poids, messagerie, photos de séance), bibliothèque de vidéos d'exercices
réutilisable, contenu Mindset/Nutrition, et réglages coach.

Utilise le **même projet Supabase** que `deuzell-app`.

## Mise en route

Voir la section **"6. App web coach"** de
[`../deuzell-app/README-SETUP.md`](../deuzell-app/README-SETUP.md) pour la
procédure complète (migrations SQL, déploiement de l'Edge Function
`create-client`, création du compte coach).

Résumé une fois les migrations et l'Edge Function en place :

```bash
cp .env.example .env
# mêmes valeurs VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY que deuzell-app/.env
npm install
npm run dev
```

## Structure

- `src/lib/api.js` — toute la couche d'accès Supabase (lecture/écriture).
- `src/theme.js` — mêmes tokens visuels (couleurs, catégories) que l'app mobile.
- `src/pages/` — Login, Dashboard (liste clients), ClientDetail (fiche
  client), Bibliotheque (vidéos d'exercices), Parametres (identité coach,
  offres, unité/langue par défaut), ContenuGeneral (Mindset/Nutrition par défaut).
- `supabase/functions/create-client` (dans `deuzell-app/supabase/functions`) —
  seul endroit qui crée un compte client, via la service role key côté serveur.
