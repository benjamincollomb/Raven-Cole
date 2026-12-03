-- Migration sans suppression des contenus existants.
begin;
alter table public.raven_content drop constraint if exists raven_content_section_check;
alter table public.raven_content add constraint raven_content_section_check check(section in ('romans','actualites','projets','auteur','contact','medias','films'));
insert into public.raven_content(section,content) values ('films','[]'::jsonb) on conflict (section) do nothing;
commit;
select section from public.raven_content order by section;
