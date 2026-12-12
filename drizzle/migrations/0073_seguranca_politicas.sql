-- 0073: fecha as políticas que o Lovable apontou (11/12/2026).
-- AGUARDANDO REVISÃO: ainda NÃO aplicada no banco hospedado.
-- Aplicar depois do merge, pelo caminho de sempre, e testar o roteiro do PR.
--
-- Achado 1: "Admin full access embaixadoras" (USING sempre verdadeiro).
-- Essa política não existe em nenhuma migração do repositório: ela só está
-- no banco hospedado. A tabela (user_id, numero, desde) já não é legível
-- pelo cliente desde a 0046 (REVOKE SELECT de anon/authenticated; o selo
-- sai por e_embaixadora()/selo_de(), security definer) e ninguém escreve
-- nela pelo cliente (o título nasce no gatilho da 0039). Mesmo assim,
-- política permissiva esquecida é armadilha: se um GRANT voltar um dia,
-- ela libera a tabela inteira. Aqui ela cai, cai também a antiga
-- "Embaixadora é título público" (USING true, da 0039, hoje inócua pelo
-- REVOKE) e fica uma regra restrita como defesa em profundidade:
-- a própria embaixadora ou admin (has_role, padrão do projeto).
-- Sem GRANT novo de propósito: o acesso direto continua fechado.
--
-- Achado 2: SELECT em storage.objects sem vínculo com auth.uid() permitia
-- LISTAR os arquivos de avatars/covers/stickers/videos. O app nunca lista
-- bucket (sem .list() em src/): foto de perfil, capa e figurinha são
-- exibidas por URL pública (getPublicUrl) e o vídeo, por URL assinada
-- (createSignedUrl em src/lib/video-perfil.ts). Bucket público não precisa
-- de política SELECT para a URL pública funcionar; a política só servia
-- para listar. Então, nos três buckets públicos, SELECT passa a ser só da
-- própria pasta (mesmo padrão das políticas de escrita existentes), o que
-- mantém upload/remoção do dono e fecha a listagem dos arquivos alheios.
--
-- O bucket videos é PRIVADO (public = false, 0033): sem SELECT, a URL
-- assinada não é gerada e o vídeo de perfil some. Restringir à própria
-- pasta quebraria ver o vídeo de outra pessoa. Por isso a regra de videos
-- espelha quem já pode ver cada vídeo no app: a dona da pasta, admin,
-- quem pode ver o perfil da dona do vídeo de perfil (público ou amiga,
-- sem bloqueio, conta de teste só para quem já as vê) e, nos vídeos de
-- amigos, dono/autor sempre e qualquer pessoa que pode ver a página
-- quando o vídeo está 'no_ar' (mesma visibilidade da 0033). Arquivo órfão
-- ou pendente/recusado deixa de ser listável por terceiros.

-- ---------------------------------------------------------------- embaixadoras
DROP POLICY IF EXISTS "Admin full access embaixadoras" ON public.embaixadoras;
DROP POLICY IF EXISTS "Embaixadora é título público" ON public.embaixadoras;
DROP POLICY IF EXISTS "Embaixadora e admin veem o título" ON public.embaixadoras;

CREATE POLICY "Embaixadora e admin veem o título"
  ON public.embaixadoras FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Reafirma a 0046: sem acesso direto do cliente, com ou sem política.
REVOKE ALL ON public.embaixadoras FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------- buckets públicos: só a dona
-- avatars (foto de perfil), covers (capas) e stickers (figurinhas) são
-- públicos: a exibição por URL pública não passa por estas políticas.
DROP POLICY IF EXISTS "Ver fotos de perfil" ON storage.objects;
CREATE POLICY "Ver fotos de perfil" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars'
         AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Ver capas" ON storage.objects;
CREATE POLICY "Ver capas" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'covers'
         AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Ver figurinhas" ON storage.objects;
CREATE POLICY "Ver figurinhas" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'stickers'
         AND (storage.foldername(name))[1] = auth.uid()::text);

-- ------------------------------------------------------------ videos (privado)
-- Quem pode ver o arquivo de vídeo _path, seguindo a visibilidade do app.
-- Security definer para ler profiles/videos_amigos sem depender dos grants
-- de coluna do cliente (0062) nem cair na RLS dessas tabelas.
CREATE OR REPLACE FUNCTION public.pode_ver_video(_path text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.has_role(auth.uid(), 'admin')
    -- vídeo de perfil: quem pode ver o perfil da dona
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.video_path = _path
        AND NOT public.is_blocked_between(auth.uid(), p.id)
        AND (p.id = auth.uid()
             OR p.profile_mode = 'publico'
             OR public.sao_amigos(auth.uid(), p.id))
        AND (NOT p.is_test OR public.ve_contas_de_teste())
    )
    -- vídeo de amigo: dono/autor sempre; 'no_ar', quem pode ver a página
    OR EXISTS (
      SELECT 1
      FROM public.videos_amigos v
      JOIN public.profiles p ON p.id = v.dono
      WHERE v.path = _path
        AND (v.dono = auth.uid()
             OR v.de = auth.uid()
             OR (v.status = 'no_ar'
                 AND NOT public.is_blocked_between(auth.uid(), v.dono)
                 AND (p.profile_mode = 'publico'
                      OR public.sao_amigos(auth.uid(), v.dono))
                 AND (NOT p.is_test OR public.ve_contas_de_teste())))
    )
  );
$$;
REVOKE ALL ON FUNCTION public.pode_ver_video(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_ver_video(text) TO authenticated;

-- "Ver vídeos" é o nome que o Lovable mostra no banco hospedado;
-- "Ver vídeo de perfil" é o nome criado pela 0033. Derruba os dois.
DROP POLICY IF EXISTS "Ver vídeos" ON storage.objects;
DROP POLICY IF EXISTS "Ver vídeo de perfil" ON storage.objects;
DROP POLICY IF EXISTS "Ver vídeo publicado ou meu" ON storage.objects;
CREATE POLICY "Ver vídeo publicado ou meu" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'videos'
         AND ((storage.foldername(name))[1] = auth.uid()::text
              OR public.pode_ver_video(name)));
