-- Exécuter dans SQL Editor, après avoir créé le compte auteur dans Authentication > Users.
create table if not exists public.raven_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.raven_admins enable row level security;
revoke all on public.raven_admins from anon, authenticated;
create or replace function public.raven_is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.raven_admins where user_id = auth.uid()); $$;
revoke all on function public.raven_is_admin() from public;
grant execute on function public.raven_is_admin() to authenticated;
create table if not exists public.raven_content (section text primary key check(section in ('romans','actualites','projets','auteur','contact','medias')), content jsonb not null);
alter table public.raven_content enable row level security;
revoke all on public.raven_content from anon, authenticated;
grant select on public.raven_content to anon, authenticated;
grant update on public.raven_content to authenticated;
drop policy if exists raven_read on public.raven_content;
create policy raven_read on public.raven_content for select to anon, authenticated using (true);
drop policy if exists raven_write on public.raven_content;
create policy raven_write on public.raven_content for update to authenticated using (public.raven_is_admin()) with check (public.raven_is_admin());
insert into public.raven_content(section,content) values ('romans', '[{"id": "ombre-silence", "titre": "L’Ombre du silence", "genre": "Policier", "statut": "En cours d’écriture", "serie": "", "tome": "", "couverture": "", "description": "Un ancien policier de Lausanne voit ressurgir une affaire qu’il croyait résolue.", "resume": "Retiré dans un chalet au pied du Moléson, un ancien policier reçoit un appel de l’agent qu’il a formé. Sa dernière affaire menace de refaire surface.", "pages": "", "date": "", "isbn": "", "formats": [], "extrait": "", "achats": []}]'::jsonb) on conflict (section) do nothing;
insert into public.raven_content(section,content) values ('actualites', '[]'::jsonb) on conflict (section) do nothing;
insert into public.raven_content(section,content) values ('projets', '[{"titre": "L’Ombre du silence", "genre": "Policier", "description": "Une enquête au cœur de la Suisse romande.", "etape": "Écriture", "progression": null, "date": "", "couverture": ""}, {"titre": "Série Corsair — titre à confirmer", "genre": "Historique", "description": "Le parcours de Jack Callahan, pilote de Corsair dans le Pacifique pendant la Seconde Guerre mondiale.", "etape": "Écriture", "progression": null, "date": "", "couverture": ""}]'::jsonb) on conflict (section) do nothing;
insert into public.raven_content(section,content) values ('auteur', '{"nom": "Raven Cole", "portrait": "", "biographie": "Raven Cole écrit des romans historiques, policiers et des thrillers.", "parcours": "", "inspirations": "", "citation": "Chaque histoire ouvre la porte vers un autre monde."}'::jsonb) on conflict (section) do nothing;
insert into public.raven_content(section,content) values ('contact', '{"email": "", "formspree": "", "reseaux": []}'::jsonb) on conflict (section) do nothing;
insert into public.raven_content(section,content) values ('medias', '[]'::jsonb) on conflict (section) do nothing;

-- Remplacer l'adresse ci-dessous par celle du compte auteur créé dans Authentication.
insert into public.raven_admins(user_id) select id from auth.users where email = 'REMPLACER@EXEMPLE.COM' on conflict do nothing;
