-- 0074: avisos de segurança do Lovable (checagem de 12/12/2026).
--
-- O que muda aqui:
-- 1. Funções de consulta sobre outra pessoa (membro de teia, pode criar
--    rolê, amizade, bloqueio, pode falar, presença) só respondem sobre
--    a própria pessoa logada, admin ou chamada interna do servidor.
--    Elas continuam executáveis porque políticas de RLS as usam com
--    auth.uid(); revogar quebraria a leitura (inclusive deslogada).
-- 2. pode_ganhar_estrela vira só interna (quem chama é confirmar_presenca).
-- 3. Vídeo de amigo só entra como 'pendente': a dona aprova depois.
-- 4. Figurinha do Pippo (ids 24 a 52) é cobrada por gatilho no INSERT,
--    na conversa, na tribo e no mural. O cliente não desconta mais
--    antes (senão cobrava duas vezes). Premium e conta de teste não
--    gastam, como antes (tem_premium). Figurinha criada pela pessoa
--    (sticker_path) continua grátis, mas o caminho tem de ser da pasta
--    dela.
-- 5. Código de resgate novo tem 12 letras sorteadas com gen_random_uuid
--    (antes: 8 letras de md5(random())).
-- 6. Convite e resgate têm limite de tentativas erradas por conta:
--    10 falhas bloqueiam novos códigos por 1 hora. As colunas ficam em
--    profiles, então já entram na exportação e na exclusão da conta.
--
-- O que NÃO muda: a validade de 8h das URLs de mídia (decisão de
-- 02/11, com renovação na metade do caminho) fica como está.

-- 1. Consultas sobre outra pessoa -------------------------------------

CREATE OR REPLACE FUNCTION public.is_teia_member(_teia text, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN _user = auth.uid()
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (SELECT 1 FROM public.teia_members WHERE teia_id = _teia AND user_id = _user)
      OR EXISTS (SELECT 1 FROM public.teias WHERE id = _teia AND owner_id = _user)
    ELSE false
  END
$$;
-- Sem REVOKE: política de RLS usa esta função também deslogada (ver
-- funcao-fechada.test.ts). A guarda acima é o que fecha a consulta.

CREATE OR REPLACE FUNCTION public.pode_criar_role_na_tribo(_tribo bigint, _quem uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN _quem = auth.uid()
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (
      SELECT 1 FROM public.teias t
      WHERE t.id = _tribo AND (t.owner_id = _quem OR public.is_teia_member(t.id, _quem))
    )
    ELSE false
  END
$$;
-- Idem: fica executável por causa das políticas; a guarda fecha o resto.

CREATE OR REPLACE FUNCTION public.is_blocked_between(_a uuid, _b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN auth.uid() IN (_a, _b)
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (SELECT 1 FROM public.blocks WHERE (blocker_id = _a AND blocked_id = _b) OR (blocker_id = _b AND blocked_id = _a))
    ELSE false
  END
$$;
REVOKE ALL ON FUNCTION public.is_blocked_between(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_blocked_between(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.sao_amigos(_a uuid, _b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN auth.uid() IN (_a, _b)
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (
      SELECT 1 FROM public.connections c
      WHERE c.status = 'aceita'
        AND ((c.requester_id = _a AND c.addressee_id = _b)
          OR (c.requester_id = _b AND c.addressee_id = _a))
    ) AND NOT public.is_blocked_between(_a, _b)
    ELSE false
  END
$$;
REVOKE ALL ON FUNCTION public.sao_amigos(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sao_amigos(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.pode_falar_na_tribo(_teia bigint, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN _user = auth.uid()
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN public.has_role(_user, 'admin')
      OR EXISTS (SELECT 1 FROM public.teias t WHERE t.id = _teia AND t.owner_id = _user)
      OR (public.is_teia_member(_teia::text, _user)
          AND NOT EXISTS (SELECT 1 FROM public.tribo_silenciados s WHERE s.teia_id = _teia AND s.user_id = _user))
    ELSE false
  END
$$;
REVOKE ALL ON FUNCTION public.pode_falar_na_tribo(bigint, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_falar_na_tribo(bigint, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.estive_no_role(_teia bigint, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN _user = auth.uid()
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (SELECT 1 FROM public.teia_attendances WHERE teia_id = _teia AND user_id = _user)
    ELSE false
  END
$$;
REVOKE ALL ON FUNCTION public.estive_no_role(bigint, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.estive_no_role(bigint, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.pode_declarar_presenca(_teia bigint, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN _user = auth.uid()
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
      OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'))
    THEN EXISTS (
      SELECT 1 FROM public.teias t
      WHERE t.id = _teia
        AND t.starts_at IS NOT NULL
        AND now() BETWEEN t.starts_at - interval '30 minutes' AND t.starts_at + interval '12 hours'
        AND (t.owner_id = _user OR public.is_teia_member(t.id, _user))
    )
    ELSE false
  END
$$;
REVOKE ALL ON FUNCTION public.pode_declarar_presenca(bigint, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_declarar_presenca(bigint, uuid) TO authenticated;

-- 2. Elegibilidade da estrela é assunto interno ----------------------

REVOKE ALL ON FUNCTION public.pode_ganhar_estrela(uuid) FROM PUBLIC, anon, authenticated;

-- 3. Vídeo de amigo entra pendente -----------------------------------

DROP POLICY IF EXISTS "Enviar vídeo para amiga" ON public.videos_amigos;
CREATE POLICY "Enviar vídeo para amiga" ON public.videos_amigos FOR INSERT TO authenticated
  WITH CHECK (de = auth.uid() AND status = 'pendente' AND public.sao_amigos(auth.uid(), para));

-- 4. Figurinha do Pippo cobrada no INSERT ----------------------------

CREATE OR REPLACE FUNCTION public.cobrar_figurinha()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
BEGIN
  -- Chamada do servidor (service_role/seed) não tem auth.uid() e não paga.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF (to_jsonb(NEW) ->> 'sticker_path') IS NOT NULL
     AND (to_jsonb(NEW) ->> 'sticker_path') NOT LIKE auth.uid()::text || '/%' THEN
    RAISE EXCEPTION 'figurinha_de_outra_pessoa';
  END IF;
  -- Só o pacote do Pippo custa Pippin (ids 24 a 52 do catálogo).
  IF NEW.sticker BETWEEN 24 AND 52 AND NOT public.gastar_figurinha() THEN
    RAISE EXCEPTION 'sem_credito_figurinha';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.cobrar_figurinha() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS direct_messages_cobrar_figurinha ON public.direct_messages;
CREATE TRIGGER direct_messages_cobrar_figurinha
  BEFORE INSERT ON public.direct_messages
  FOR EACH ROW EXECUTE FUNCTION public.cobrar_figurinha();

DROP TRIGGER IF EXISTS teia_messages_cobrar_figurinha ON public.teia_messages;
CREATE TRIGGER teia_messages_cobrar_figurinha
  BEFORE INSERT ON public.teia_messages
  FOR EACH ROW EXECUTE FUNCTION public.cobrar_figurinha();

DROP TRIGGER IF EXISTS posts_cobrar_figurinha ON public.posts;
CREATE TRIGGER posts_cobrar_figurinha
  BEFORE INSERT ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.cobrar_figurinha();

-- O desconto agora é do gatilho; ninguém chama gastar_figurinha direto.
REVOKE ALL ON FUNCTION public.gastar_figurinha() FROM PUBLIC, anon, authenticated;

-- 5. Limite de tentativas de código ----------------------------------

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS codigo_tentativas_falhas integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS codigo_bloqueado_ate timestamptz;

CREATE OR REPLACE FUNCTION public.pode_tentar_codigo()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
DECLARE bloqueado timestamptz;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT codigo_bloqueado_ate INTO bloqueado FROM public.profiles WHERE id = auth.uid();
  IF bloqueado IS NOT NULL AND bloqueado <= now() THEN
    UPDATE public.profiles
       SET codigo_tentativas_falhas = 0, codigo_bloqueado_ate = NULL
     WHERE id = auth.uid();
    RETURN true;
  END IF;
  RETURN bloqueado IS NULL;
END $$;
REVOKE ALL ON FUNCTION public.pode_tentar_codigo() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.registrar_falha_codigo()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  UPDATE public.profiles
     SET codigo_tentativas_falhas = codigo_tentativas_falhas + 1,
         codigo_bloqueado_ate = CASE
           WHEN codigo_tentativas_falhas + 1 >= 10 THEN now() + interval '1 hour'
           ELSE codigo_bloqueado_ate END
   WHERE id = auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.registrar_falha_codigo() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.limpar_falhas_codigo()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  UPDATE public.profiles
     SET codigo_tentativas_falhas = 0, codigo_bloqueado_ate = NULL
   WHERE id = auth.uid() AND codigo_tentativas_falhas > 0;
END $$;
REVOKE ALL ON FUNCTION public.limpar_falhas_codigo() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.usar_convite(_code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
DECLARE ok boolean; dona uuid;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  IF NOT public.pode_tentar_codigo() THEN RETURN false; END IF;
  UPDATE public.invites SET used_by = auth.uid(), used_at = now()
   WHERE code = _code AND used_by IS NULL AND owner_id <> auth.uid()
   RETURNING owner_id INTO dona;
  GET DIAGNOSTICS ok = ROW_COUNT;
  IF ok AND dona IS NOT NULL THEN
    INSERT INTO public.connections (requester_id, addressee_id, status, accepted_at)
      VALUES (dona, auth.uid(), 'aceita', now())
      ON CONFLICT DO NOTHING;
    PERFORM public.virar_embaixadora(auth.uid());
    PERFORM public.limpar_falhas_codigo();
  ELSE
    PERFORM public.registrar_falha_codigo();
  END IF;
  RETURN ok;
END $$;
REVOKE ALL ON FUNCTION public.usar_convite(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.usar_convite(text) TO authenticated;

-- 6. Resgate: código mais forte e limite de tentativas ---------------

CREATE OR REPLACE FUNCTION public.gerar_resgate(p_campaign uuid)
RETURNS TABLE (codigo text, expires_at timestamptz, bonus text, nome text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
DECLARE camp record; novo text; expira timestamptz := now() + interval '30 minutes';
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  SELECT c.* INTO camp FROM public.partner_campaigns c WHERE c.id = p_campaign;
  IF NOT FOUND THEN RETURN; END IF;
  IF NOT public.eh_parceiro_ativo(camp.partner_id) AND NOT public.is_teia_member(camp.teia_id::text, auth.uid()) THEN
    RETURN;
  END IF;
  -- 12 letras do alfabeto sem 0/O/1/I/L, sorteadas com gen_random_uuid
  -- (48 bits). O formato antigo era XXXX-XXXX de md5(random()).
  novo := translate(upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
                    '0123456789', 'GHJKMNPQRS');
  novo := substr(novo, 1, 4) || '-' || substr(novo, 5, 4) || '-' || substr(novo, 9, 4);
  INSERT INTO public.campaign_redemptions (campaign_id, user_id, code, expires_at)
    VALUES (p_campaign, auth.uid(), novo, expira);
  RETURN QUERY SELECT novo, expira, camp.bonus, camp.title;
END $$;
REVOKE ALL ON FUNCTION public.gerar_resgate(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.gerar_resgate(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.validar_resgate(p_code text)
RETURNS TABLE (ok boolean, bonus text, nome text, motivo text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public' AS $$
DECLARE r record; camp record; limpo text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN QUERY SELECT false, NULL::text, NULL::text, 'entre'::text; RETURN;
  END IF;
  IF NOT public.pode_tentar_codigo() THEN
    RETURN QUERY SELECT false, NULL::text, NULL::text, 'muitas_tentativas'::text; RETURN;
  END IF;
  limpo := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  SELECT * INTO r FROM public.campaign_redemptions
   WHERE upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g')) = limpo
   ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.registrar_falha_codigo();
    RETURN QUERY SELECT false, NULL::text, NULL::text, 'nao_achei'::text; RETURN;
  END IF;
  SELECT * INTO camp FROM public.partner_campaigns WHERE id = r.campaign_id;
  IF NOT public.eh_parceiro_ativo(camp.partner_id) THEN
    RETURN QUERY SELECT false, NULL::text, NULL::text, 'nao_e_parceiro'::text; RETURN;
  END IF;
  IF r.redeemed_at IS NOT NULL THEN
    RETURN QUERY SELECT false, camp.bonus, camp.title, 'ja_usado'::text; RETURN;
  END IF;
  IF r.expires_at < now() THEN
    RETURN QUERY SELECT false, camp.bonus, camp.title, 'venceu'::text; RETURN;
  END IF;
  UPDATE public.campaign_redemptions SET redeemed_at = now() WHERE id = r.id;
  PERFORM public.limpar_falhas_codigo();
  RETURN QUERY SELECT true, camp.bonus, camp.title, 'ok'::text;
END $$;
REVOKE ALL ON FUNCTION public.validar_resgate(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.validar_resgate(text) TO authenticated;
