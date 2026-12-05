-- 0073 — A embaixadora da tribo troca a capa.
--
-- Pedido da Ju (05/12): "a embaixadora de cada tribo deve poder trocar a capa
-- da tribo". Embaixadora é o título de quem chegou no começo (0039); aqui ela
-- ganha, em cada tribo de que participa, a mesma permissão de capa que a
-- criadora tem: trocar a foto e arrastar o enquadre. Nada mais muda: nome,
-- descrição, regras, entrada e o resto da tribo continuam só com a criadora.
--
-- Quatro peças:
--   1. list_teias avisa "eu sou embaixadora desta tribo" (i_am_embaixadora),
--      para a tela mostrar os botões de capa para ela também.
--      ATENÇÃO: a função em produção tinha colunas a mais que nenhuma
--      migration registra (who_roles, tribo_id, missao, valores, visao,
--      figurinha, link_publico, i_can_role — conferidas no types.ts gerado do
--      banco vivo). Esta versão registra o desenho completo: o corpo da 0034
--      mais essas colunas lidas direto da tabela, i_can_role via
--      pode_criar_role_na_tribo (0041) e a nova i_am_embaixadora.
--   2. GRANT por coluna de capa, para valer mesmo se o UPDATE por tabela da
--      0006 já tiver sido revogado em produção.
--   3. Uma policy deixa a embaixadora membra atualizar a linha da tribo.
--   4. Um gatilho garante que, para quem não é criadora nem admin, só a capa
--      (cover_path, cover_x, cover_y) pode mudar. Service role, gatilhos e
--      migrations (auth.uid() nulo) passam direto.
--
-- Idempotente: pode rodar mais de uma vez.

-- 1. list_teias com o desenho completo + i_am_embaixadora.
--    Mudar o retorno exige DROP antes.
DROP FUNCTION public.list_teias(uuid, bigint);
CREATE OR REPLACE FUNCTION public.list_teias(_creator uuid DEFAULT NULL::uuid, _id bigint DEFAULT NULL::bigint)
 RETURNS TABLE(id bigint, kind text, name text, mode text, category text, city text, place text, when_text text, creator_nickname text, created_at timestamp with time zone, starts_at timestamp with time zone, capacity integer, going_count integer, i_am_going boolean, about text, rule text, official boolean, member_count integer, i_am_member boolean, cover_path text, audience text, who_posts text, i_can_post boolean, i_am_creator boolean, entrada text, meu_pedido text, pedidos_abertos integer, sensivel boolean, ja_consenti boolean, who_roles text, tribo_id bigint, missao text, valores text, visao text, figurinha text, link_publico boolean, i_can_role boolean, i_am_embaixadora boolean)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT t.id, t.kind, t.name, t.mode, t.category, t.city, t.place, t.when_text,
         CASE WHEN t.official THEN 'nommi' ELSE t.creator_nickname END,
         t.created_at, t.starts_at, t.capacity,
         (SELECT count(*)::int FROM public.teia_rsvps r WHERE r.teia_id = t.id),
         EXISTS (SELECT 1 FROM public.teia_rsvps r WHERE r.teia_id = t.id AND r.user_id = auth.uid()),
         t.about, t.rule, t.official,
         (SELECT count(*)::int FROM public.teia_members m WHERE m.teia_key = t.id::text),
         EXISTS (SELECT 1 FROM public.teia_members m WHERE m.teia_key = t.id::text AND m.user_id = auth.uid()),
         t.cover_path, t.audience, t.who_posts,
         public.pode_falar_na_tribo(t.id, auth.uid()),
         t.created_by = auth.uid(),
         t.entrada,
         (SELECT p.status FROM public.pedidos_de_tribo p
           WHERE p.teia_id = t.id AND p.user_id = auth.uid()),
         CASE WHEN t.created_by = auth.uid()
              THEN (SELECT count(*)::int FROM public.pedidos_de_tribo p
                     WHERE p.teia_id = t.id AND p.status = 'pendente')
              ELSE 0 END,
         t.sensivel,
         public.consenti_na_tribo(t.id),
         t.who_roles, t.tribo_id, t.missao, t.valores, t.visao, t.figurinha, t.link_publico,
         public.pode_criar_role_na_tribo(t.id, auth.uid()),
         (public.e_embaixadora(auth.uid())
          AND EXISTS (SELECT 1 FROM public.teia_members m
                       WHERE m.teia_key = t.id::text AND m.user_id = auth.uid()))
  FROM public.teias t
  WHERE auth.uid() IS NOT NULL
    AND (NOT t.is_test OR public.ve_contas_de_teste())
    AND (t.official OR NOT public.is_blocked_between(auth.uid(), t.created_by))
    AND (_creator IS NULL OR t.created_by = _creator)
    AND (_id IS NULL OR t.id = _id)
  ORDER BY t.official DESC, t.created_at DESC
  LIMIT 200
$function$;
REVOKE ALL ON FUNCTION public.list_teias(uuid, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_teias(uuid, bigint) TO authenticated;

-- 2. Permissão por coluna de capa: vale para criadora e embaixadora, qualquer
--    que seja o estado do GRANT por tabela da 0006 em produção.
GRANT UPDATE (cover_path, cover_x, cover_y) ON public.teias TO authenticated;

-- 3. A policy abre a linha para a embaixadora membra; o gatilho limita o que
--    pode mudar.
DROP POLICY IF EXISTS "Embaixadora troca a capa da tribo" ON public.teias;
CREATE POLICY "Embaixadora troca a capa da tribo" ON public.teias FOR UPDATE TO authenticated
  USING (public.e_embaixadora(auth.uid())
         AND EXISTS (SELECT 1 FROM public.teia_members m
                      WHERE m.teia_key = id::text AND m.user_id = auth.uid()))
  WITH CHECK (public.e_embaixadora(auth.uid())
         AND EXISTS (SELECT 1 FROM public.teia_members m
                      WHERE m.teia_key = id::text AND m.user_id = auth.uid()));

-- 4. Quem não é criadora nem admin só mexe na capa, mesmo que chame a API por
--    fora do app. Comparar as linhas sem as três colunas de capa: qualquer
--    outra diferença barra.
CREATE OR REPLACE FUNCTION public.teias_so_capa_para_embaixadora()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  -- Servidor, gatilhos e migrations: auth.uid() é nulo, segue o jogo.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  -- Criadora e admin já podem tudo pelas policies antigas.
  IF NEW.created_by IS NOT DISTINCT FROM auth.uid()
     OR public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF (to_jsonb(NEW) - 'cover_path' - 'cover_x' - 'cover_y')
     IS DISTINCT FROM (to_jsonb(OLD) - 'cover_path' - 'cover_x' - 'cover_y') THEN
    RAISE EXCEPTION 'Quem não é criadora só pode trocar a capa da tribo.';
  END IF;
  RETURN NEW;
END $$;
-- DROP + CREATE zera a ACL: fecha de novo (mesmo cuidado da 0066 e do teste
-- funcao-fechada).
REVOKE ALL ON FUNCTION public.teias_so_capa_para_embaixadora() FROM PUBLIC, anon;
DROP TRIGGER IF EXISTS teias_so_capa_para_embaixadora ON public.teias;
CREATE TRIGGER teias_so_capa_para_embaixadora BEFORE UPDATE ON public.teias
  FOR EACH ROW EXECUTE FUNCTION public.teias_so_capa_para_embaixadora();
