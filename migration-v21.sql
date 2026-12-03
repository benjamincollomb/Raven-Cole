BEGIN;
ALTER TABLE public.raven_content DROP CONSTRAINT IF EXISTS raven_content_section_check;
ALTER TABLE public.raven_content ADD CONSTRAINT raven_content_section_check CHECK (section IN ('romans','actualites','projets','auteur','contact','medias','films','agenda'));
INSERT INTO public.raven_content(section,content) VALUES ('agenda','[]'::jsonb) ON CONFLICT (section) DO NOTHING;
COMMIT;
SELECT section FROM public.raven_content ORDER BY section;
