import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Icon } from "./art";
import "./aviso-perfil.css";

/**
 * "Seu perfil ficará oculto em breve" (ideia da Ju, 07/12).
 * Regra dela: 30 dias de tolerância; foto obrigatória; sem foto ou sem as
 * etapas de verificação o perfil fica oculto; perfil verificado pela
 * plataforma tem selo (o selo já existe no app: "Perfil conferido pela
 * nommi"). Justificativa dela: proteger pessoas vulneráveis.
 *
 * Esta etapa é só o aviso: esconder de verdade nas listas é regra de
 * servidor e entra numa próxima, com o "pode" dela.
 */
export const DIAS_TOLERANCIA_PERFIL = 30;

export type FaltaPerfil = { foto: boolean; descricao: boolean; interesses: boolean };

/** O que falta no perfil e quantos dias restam antes dos 30 de tolerância. */
export function usePerfilOculto(me: string | null) {
  const [st, setSt] = useState<{
    ready: boolean;
    falta: FaltaPerfil;
    dias: number;
  }>({
    ready: false,
    falta: { foto: false, descricao: false, interesses: false },
    dias: DIAS_TOLERANCIA_PERFIL,
  });
  useEffect(() => {
    if (!me) return;
    let alive = true;
    void (async () => {
      const db = supabase as unknown as SupabaseClient;
      const { data } = await db
        .from("profiles")
        .select("avatar_url, avatar_figura, about, interests, created_at")
        .eq("id", me)
        .maybeSingle();
      if (!alive) return;
      if (!data) {
        setSt((s) => ({ ...s, ready: true }));
        return;
      }
      const criado = data.created_at ? new Date(data.created_at).getTime() : Date.now();
      const passados = Math.floor((Date.now() - criado) / 86400000);
      setSt({
        ready: true,
        falta: {
          foto: !data.avatar_url && !data.avatar_figura,
          descricao: !(data.about || "").trim(),
          interesses: (data.interests || []).length < 5,
        },
        dias: Math.max(0, DIAS_TOLERANCIA_PERFIL - passados),
      });
    })();
    return () => {
      alive = false;
    };
  }, [me]);
  return st;
}

export function AvisoPerfil({ falta, dias }: { falta: FaltaPerfil; dias: number }) {
  const faltando = [
    falta.foto ? "foto" : null,
    falta.descricao ? "descrição" : null,
    falta.interesses ? "5 interesses" : null,
  ].filter((x): x is string => Boolean(x));
  if (!faltando.length) return null;
  const lista = faltando.join(" · ");
  return (
    <section className="aviso-perfil" role="alert">
      <span className="aviso-perfil-icone" aria-hidden="true">
        <Icon name="eye-off" />
      </span>
      <div className="aviso-perfil-texto">
        <h2>{dias > 0 ? "Seu nommi fica oculto em breve" : "Seu nommi pode ficar oculto"}</h2>
        <p>
          {dias > 0
            ? `${faltando.length > 1 ? "Faltam" : "Falta"}: ${lista}. Sem isso, seu perfil sai da vitrine em ${
                dias === 1 ? "1 dia" : `${dias} dias`
              } e as pessoas não te encontram.`
            : `${faltando.length > 1 ? "Faltam" : "Falta"}: ${lista}. O prazo acabou: complete agora para continuar aparecendo para as pessoas.`}
        </p>
        <Button asChild className="wide">
          <Link to="/perfil">
            Completar meu nommi
            <Icon name="arrow" />
          </Link>
        </Button>
        <p className="aviso-perfil-nota">Perfil verificado pela nommi ganha um selo.</p>
      </div>
    </section>
  );
}

/** Versão ligada na conta real: lê o perfil e some quando está completo. */
export function AvisoPerfilOculto({ me }: { me: string }) {
  const { ready, falta, dias } = usePerfilOculto(me);
  if (!ready) return null;
  return <AvisoPerfil falta={falta} dias={dias} />;
}
