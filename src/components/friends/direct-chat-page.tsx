import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./surfaces";
import { useDemoSession } from "./session";
import { DirectChat } from "./direct-chat";
import { supabase } from "@/integrations/supabase/client";
import { enderecoDaImagem } from "@/lib/covers";

/** Abre a conversa a sós com uma pessoa, buscando o nome e a foto dela. */
export function DirectChatPage({ id }: { id: string }) {
  const { cloudUser, demoMode } = useDemoSession();
  const real = !!cloudUser && !demoMode;
  const [quem, setQuem] = useState<{ nickname: string; avatar_url: string } | null>(null);
  const [emComum, setEmComum] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!real) return;
    void supabase
      .from("profiles")
      .select("nickname,avatar_url,interests")
      .eq("id", id)
      .maybeSingle()
      .then(async ({ data }) => {
        if (data) {
          const d = data as { nickname: string; avatar_url: string; interests: string[] | null };
          setQuem(d);
          // Interesses em comum alimentam o quebra-gelo da primeira mensagem.
          if (d.interests?.length && cloudUser) {
            const { data: eu } = await supabase
              .from("profiles")
              .select("interests")
              .eq("id", cloudUser.id)
              .maybeSingle();
            const meus = new Set(
              ((eu as { interests: string[] | null } | null)?.interests ?? []).map((i) => i),
            );
            setEmComum(d.interests.filter((i) => meus.has(i)));
          }
          setReady(true);
          return;
        }
        // Perfil privado de uma amizade aceita: a linha não vem pela tabela
        // (RLS), mas nome e foto já aparecem na lista de conversas — mesma
        // informação, mesma fonte. Sem isso a conversa não abre e o selo de
        // recados novos nunca zera.
        const { data: convs } = await supabase.rpc("minhas_conversas");
        const c = (
          (convs as { outro_id: string; nickname: string; avatar_url: string }[] | null) ?? []
        ).find((x) => x.outro_id === id);
        setQuem(c ? { nickname: c.nickname, avatar_url: c.avatar_url } : null);
        setReady(true);
      });
  }, [id, real]);

  if (!real)
    return (
      <EmptyState
        title="Entre na sua conta para conversar."
        text="As conversas a sós são entre contas reais."
      >
        <Button asChild>
          <Link to="/conta">Entrar</Link>
        </Button>
      </EmptyState>
    );
  if (!ready) return <p className="small-note">Abrindo a conversa…</p>;
  if (!quem)
    return (
      <EmptyState
        title="Esta pessoa não está disponível."
        text="O perfil pode ter sido apagado, ou vocês não são mais amizade."
      >
        <Button asChild variant="secondary">
          <Link to="/conversas">Voltar para conversas</Link>
        </Button>
      </EmptyState>
    );

  return (
    <DirectChat
      me={cloudUser!.id}
      outroId={id}
      nickname={quem.nickname || "nommi"}
      avatar={enderecoDaImagem(quem.avatar_url || "")}
      emComum={emComum}
    />
  );
}
