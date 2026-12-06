-- Conferida em 06/12 contra o banco vivo (somente leitura): as funcoes can_view_story
-- e aviso_entrou la sao as versoes antigas, com a mesma assinatura destas; o gatilho
-- entrou_avisa em teia_members ja existe; teia_members(teia_key,user_id),
-- user_roles(user_id,role com valor admin) e teias(id,created_by,name) existem.
-- NAO aplicada: depende do pode da Ju. Vai depois da 0073 (embaixadora).
-- Story "Para quem me segue" chega também em quem divide tribo com a autora
-- (decisão da Ju, 17/11): a tribo é onde a amizade começa, então quem já
-- divide uma pode ver. Quem bloqueou continua de fora.
CREATE OR REPLACE FUNCTION public.can_view_story(_author uuid, _audience text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND NOT public.is_blocked_between(auth.uid(), _author)
    AND (_author = auth.uid()
      OR EXISTS (SELECT 1 FROM public.connections c WHERE c.status = 'aceita'
            AND ((c.requester_id = auth.uid() AND c.addressee_id = _author) OR (c.addressee_id = auth.uid() AND c.requester_id = _author)))
      OR (_audience = 'todos' AND EXISTS (SELECT 1 FROM public.follows f WHERE f.follower_id = auth.uid() AND f.followed_id = _author))
      OR (_audience = 'todos' AND EXISTS (
            SELECT 1 FROM public.teia_members minha
            JOIN public.teia_members dela ON dela.teia_key = minha.teia_key
            WHERE minha.user_id = auth.uid() AND dela.user_id = _author)))
$$;

-- Quem cuida do app (Ju e Ana, papel admin) fica sabendo quando alguém entra
-- numa tribo, mesmo sem ter criado essa tribo (decisão da Ju, 17/11). A
-- criadora continua sendo avisada como antes, e ninguém recebe aviso em dobro.
CREATE OR REPLACE FUNCTION public.aviso_entrou() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE dona uuid; nome text; quem text; adm record;
BEGIN
  IF NEW.teia_key !~ '^[0-9]+$' THEN RETURN NEW; END IF;
  SELECT created_by, name INTO dona, nome FROM public.teias WHERE id = NEW.teia_key::bigint;
  SELECT nickname INTO quem FROM public.profiles WHERE id = NEW.user_id;
  PERFORM public.avisar(dona, 'entrou_na_tribo', NEW.user_id, NEW.teia_key::bigint, NULL,
    coalesce(nullif(quem,''),'Alguém') || ' entrou na tribo ' || coalesce(nome,''));
  FOR adm IN SELECT user_id FROM public.user_roles WHERE role = 'admin'
             AND user_id <> NEW.user_id AND user_id IS DISTINCT FROM dona LOOP
    PERFORM public.avisar(adm.user_id, 'entrou_na_tribo', NEW.user_id, NEW.teia_key::bigint, NULL,
      coalesce(nullif(quem,''),'Alguém') || ' entrou na tribo ' || coalesce(nome,''));
  END LOOP;
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.can_view_story(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_story(uuid, text) TO authenticated;
REVOKE ALL ON FUNCTION public.aviso_entrou() FROM PUBLIC, anon, authenticated;
