import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tribo } from "./tribos";

export type RealTeiaRow = {
  id: number;
  kind: string;
  name: string;
  mode: string;
  category: string | null;
  city: string;
  place: string;
  when_text: string;
  created_by?: string;
  creator_nickname: string;
  created_at: string;
  about?: string;
  rule?: string;
  official?: boolean;
  member_count?: number;
  i_am_member?: boolean;
  cover_path?: string;
  audience?: string;
  who_posts?: string;
  i_can_post?: boolean;
  i_am_creator?: boolean;
  /* A pessoa tem o título de embaixadora e participa desta tribo (0073):
     pode trocar a capa, como a criadora. */
  i_am_embaixadora?: boolean;
  goal?: number | null;
  starts_at?: string | null;
  capacity?: number | null;
  going_count?: number;
  i_am_going?: boolean;
  entrada?: string;
  meu_pedido?: string | null;
  pedidos_abertos?: number;
  sensivel?: boolean;
  ja_consenti?: boolean;
  /* A tribo da dona (0041): o que ela escreve e decide sobre a tribo dela. */
  missao?: string;
  valores?: string;
  visao?: string;
  /** Nome de figurinha do catálogo, nunca o desenho nem endereço de imagem. */
  figurinha?: string;
  who_roles?: string;
  link_publico?: boolean;
  /** O rolê que nasceu dentro de uma tribo aponta para ela. */
  tribo_id?: number | null;
  i_can_role?: boolean;
};

/** Converte uma tribo salva no servidor para o formato usado pelas telas. */
export function toTeia(r: RealTeiaRow): Tribo {
  return {
    id: r.id,
    name: r.name,
    mode: r.mode,
    members: r.member_count ?? 0,
    icon: r.kind === "role" ? "pin" : "teia",
    tone: r.kind === "role" ? "yellow" : "teal",
    ids: [],
    ...(r.place || r.city ? { place: [r.place, r.city].filter(Boolean).join(" · ") } : {}),
    ...(r.when_text ? { time: r.when_text } : {}),
    ...(r.creator_nickname ? { host: r.creator_nickname } : {}),
    ...(r.about ? { about: r.about } : {}),
    ...(r.rule ? { rule: r.rule } : {}),
    ...(r.official ? { official: true } : {}),
  };
}

/** Coloca primeiro as tribos da cidade da pessoa; o resto segue do mais novo ao mais antigo. */
export function sortByCity<T extends { city: string }>(list: T[], city: string): T[] {
  const c = city.trim().toLowerCase();
  if (!c) return list;
  return [
    ...list.filter((t) => t.city.trim().toLowerCase() === c),
    ...list.filter((t) => t.city.trim().toLowerCase() !== c),
  ];
}

/**
 * Quantas tribos abertas aparecem de cara na página de tribos. Catálogo grande
 * não pode virar rolagem sem fim; "Ver mais" abre o resto no mesmo lugar.
 */
export const TRIBOS_ABERTAS_INICIAIS = 6;

export function tribosAbertasVisiveis<T>(
  abertas: T[],
  verMais: boolean,
  limite = TRIBOS_ABERTAS_INICIAIS,
): T[] {
  return verMais ? abertas : abertas.slice(0, Math.max(0, limite));
}

export function useRealTeias(userId: string | null) {
  const [rows, setRows] = useState<RealTeiaRow[]>([]);
  const [joined, setJoined] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const load = useCallback(async () => {
    if (!userId) return;
    const [{ data: t }, { data: m }] = await Promise.all([
      supabase.rpc("list_teias", {}),
      supabase.from("teia_members").select("teia_key").eq("user_id", userId),
    ]);
    setRows((t as RealTeiaRow[]) ?? []);
    setJoined((m ?? []).map((x) => Number(x.teia_key)).filter(Number.isFinite));
    setReady(true);
  }, [userId]);
  useEffect(() => {
    void load();
  }, [load]);
  async function join(id: number, nickname: string) {
    if (!userId) return false;
    const { error } = await supabase
      .from("teia_members")
      .upsert({ teia_key: String(id), user_id: userId, nickname: nickname.slice(0, 40) });
    await load();
    return !error;
  }
  async function leave(id: number) {
    if (!userId) return;
    await supabase.from("teia_members").delete().eq("teia_key", String(id)).eq("user_id", userId);
    await load();
  }
  return { ready, rows, joined, reload: load, join, leave };
}

export async function createRealTeia(
  input: {
    kind: "teia" | "role";
    name: string;
    mode?: string;
    category?: string;
    city: string;
    place?: string;
    when?: string;
    about?: string;
    whoPosts?: "todos" | "criadora";
    entrada?: "aberta" | "fechada";
    sensivel?: boolean;
  },
  userId: string,
  nickname: string,
) {
  // entrada ainda não está em types.ts
  const { data, error } = await (supabase.from("teias") as ReturnType<typeof supabase.from>)
    .insert({
      kind: input.kind,
      name: input.name.trim().slice(0, 60),
      mode: input.mode ?? "Presencial",
      category: input.category ?? null,
      city: input.city.trim().slice(0, 80),
      place: (input.place ?? "").trim().slice(0, 80),
      when_text: (input.when ?? "").trim().slice(0, 60),
      created_by: userId,
      creator_nickname: nickname.slice(0, 40),
      about: (input.about ?? "").trim().slice(0, 280),
      who_posts: input.whoPosts ?? "todos",
      entrada: input.entrada ?? "aberta",
      sensivel: input.sensivel ?? false,
    })
    .select("id")
    .single();
  if (error || !data) return null;
  await supabase
    .from("teia_members")
    .upsert({ teia_key: String(data.id), user_id: userId, nickname: nickname.slice(0, 40) });
  return data.id as number;
}

export function useRealTeia(id: number, enabled: boolean) {
  const [row, setRow] = useState<RealTeiaRow | null>(null);
  const [ready, setReady] = useState(false);
  // `recarregar` existe para a dona ver a mudança na hora depois de salvar a
  // personalização, sem precisar sair da tribo e voltar.
  const carregar = useCallback(async () => {
    if (!enabled) return;
    const { data } = await supabase.rpc("list_teias", { _id: id });
    setRow(((data as RealTeiaRow[] | null) ?? [])[0] ?? null);
    setReady(true);
  }, [id, enabled]);
  useEffect(() => {
    void carregar();
  }, [carregar]);
  return { row, ready, recarregar: carregar };
}
