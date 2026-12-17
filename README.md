# L'envol · Emprunt d'ordinateurs

Next.js 15 + Supabase (base, comptes, fichiers) + Resend (e-mails).

## Installation
Voir le guide pas à pas fourni avec le projet (compte admin : `node --env-file=.env.local scripts/create-admin.mjs email motdepasse "Nom Prénom"`).

1. Supabase : créer le projet, exécuter `supabase/schema.sql`.
2. `.env.local` : copier `.env.example` et remplir.
3. `npm install && npm run dev`.
4. Créer le premier admin avec le script ci-dessus, puis le reste depuis l'interface (Utilisateurs, Paramètres, Parc > Importer).
5. Vercel : importer le dépôt, copier les variables d'environnement.

## En place
Demande publique, demandes et liste d'attente, parc (ajout, import CSV), guichet avec PIN, contrat imprimable (1 ou 2 exemplaires), signature obligatoire, retours, prolongations avec avenant, emprunteurs, archives, journal, utilisateurs et PIN, paramètres, palette Ctrl/⌘ K, 3 thèmes.

## À faire
- Remplacer le texte provisoire de `src/components/ContractSheet.tsx` par le contrat réel.
