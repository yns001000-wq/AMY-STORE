-- MySite : avis des utilisateurs (30/11/2026).
-- Un avis par compte, laissé depuis l'application. Il n'est affiché sur le site public que si la personne a donné son accord
-- ET que l'éditrice l'a publié (contrôle : contenu illicite, injurieux, hors sujet ; jamais un tri selon la note).
-- Lecture et écriture par le serveur uniquement (routes /api/avis), après vérification de la session.
create table if not exists public.avis (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  note int not null check (note between 1 and 5),
  texte text not null check (char_length(texte) between 10 and 600),
  nom_affiche text not null,          -- prénom (ou « Utilisateur MySite »), choisi par la personne
  zone text,                          -- département, pour situer l'avis
  accord_publication boolean not null default false,
  publie boolean not null default false,
  publie_le timestamptz,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
alter table public.avis enable row level security;  -- aucune politique : serveur uniquement
create index if not exists avis_publies on public.avis (publie, publie_le desc);
