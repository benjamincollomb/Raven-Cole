BEGIN;
-- Identifiants stables, y compris pour les anciennes actualités.
CREATE OR REPLACE FUNCTION public.raven_news_ids() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 IF NEW.section = 'actualites' THEN
  SELECT coalesce(jsonb_agg(CASE WHEN coalesce(e->>'id','') = '' THEN e || jsonb_build_object('id',gen_random_uuid()::text) ELSE e END ORDER BY ord), '[]'::jsonb)
  INTO NEW.content FROM jsonb_array_elements(NEW.content) WITH ORDINALITY AS x(e,ord);
 END IF;
 RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS raven_news_ids ON public.raven_content;
CREATE TRIGGER raven_news_ids BEFORE INSERT OR UPDATE ON public.raven_content FOR EACH ROW EXECUTE FUNCTION public.raven_news_ids();
UPDATE public.raven_content SET content=content WHERE section='actualites';
CREATE TABLE IF NOT EXISTS public.raven_news_likes (
 article_id text NOT NULL, visitor_id uuid NOT NULL,
 PRIMARY KEY(article_id,visitor_id)
);
ALTER TABLE public.raven_news_likes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.raven_news_likes FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.raven_news_counts(p_visitor uuid)
RETURNS TABLE(article_id text, total bigint, liked boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT e->>'id', count(l.visitor_id), coalesce(bool_or(l.visitor_id=p_visitor),false)
 FROM public.raven_content c CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN c.section='actualites' THEN c.content ELSE '[]'::jsonb END) e
 LEFT JOIN public.raven_news_likes l ON l.article_id=e->>'id'
 WHERE c.section='actualites' GROUP BY e->>'id';
$$;
CREATE OR REPLACE FUNCTION public.raven_news_like(p_article text,p_visitor uuid,p_liked boolean)
RETURNS TABLE(article_id text,total bigint,liked boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_visitor IS NULL OR p_liked IS NULL OR NOT EXISTS(SELECT 1 FROM public.raven_content c CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN c.section='actualites' THEN c.content ELSE '[]'::jsonb END) e WHERE c.section='actualites' AND e->>'id'=p_article) THEN RAISE EXCEPTION 'Actualité ou visiteur invalide'; END IF;
 IF p_liked THEN
 INSERT INTO public.raven_news_likes VALUES(p_article,p_visitor) ON CONFLICT DO NOTHING;
 ELSE
 DELETE FROM public.raven_news_likes l WHERE l.article_id=p_article AND l.visitor_id=p_visitor;
 END IF;
 RETURN QUERY SELECT p_article,count(*),coalesce(bool_or(l.visitor_id=p_visitor),false) FROM public.raven_news_likes l WHERE l.article_id=p_article;
END; $$;
REVOKE ALL ON FUNCTION public.raven_news_counts(uuid), public.raven_news_like(text,uuid,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.raven_news_counts(uuid), public.raven_news_like(text,uuid,boolean) TO anon,authenticated;
COMMIT;
SELECT 'Installation V18 réussie' AS resultat;
