import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ehFoto, fotoParaEnviar } from "./foto-do-post";
import { CENTRO, type Enquadramento } from "./enquadrar";

export type CoverSlot = "cover" | "background";
/**
 * Teto do arquivo que **entra**: generoso, porque a capa passa pelo canvas
 * antes de subir (`fotoParaEnviar`) e chega no balde com uns 300 KB.
 *
 * Isto já foi 4 MB **e** uma lista de formatos, e era o bug do iPhone pela
 * terceira vez: capa de perfil e de tribo recusava HEIC, que é o que todo
 * iPhone manda. Ver `src/lib/foto-do-post.ts`.
 */
export const MAX_COVER_BYTES = 30 * 1024 * 1024;
const BUCKET = "covers";

/**
 * Planos de fundo prontos da nommi, para quem não quer enviar foto.
 *
 * Pedido da Ju (05/12): os fundos prontos viram pinturas abstratas coloridas,
 * sem pessoas, preenchendo a capa inteira. São as mesmas oito pinturas das
 * capas padrão das tribos (public/capas-tribos/abstratas).
 *
 * Os gradientes antigos ficam marcados como legado: quem já tinha escolhido
 * um continua vendo a capa que escolheu (nada se apaga), mas a escolha nova
 * mostra só as pinturas.
 */
export type PresetDeFundo = { id: string; label: string; css: string; legado?: boolean };

const pintura = (arquivo: string) => `url("/capas-tribos/abstratas/${arquivo}") center / cover no-repeat`;

export const PRESET_BACKGROUNDS: PresetDeFundo[] = [
  { id: "pintura-verde-coral", label: "Pintura verde e coral", css: pintura("01-verde-coral.svg") },
  { id: "pintura-amanhecer", label: "Pintura amanhecer", css: pintura("02-amanhecer.svg") },
  { id: "pintura-cerrado", label: "Pintura cerrado", css: pintura("03-cerrado.svg") },
  { id: "pintura-noite-verde", label: "Pintura noite verde", css: pintura("04-noite-verde.svg") },
  { id: "pintura-coral-lima", label: "Pintura coral e lima", css: pintura("05-coral-lima.svg") },
  { id: "pintura-rio", label: "Pintura rio", css: pintura("06-rio.svg") },
  { id: "pintura-goiaba", label: "Pintura goiaba", css: pintura("07-goiaba.svg") },
  { id: "pintura-festa", label: "Pintura festa", css: pintura("08-festa.svg") },
  { id: "teia-verde", label: "Tribo verde", css: "linear-gradient(160deg,#075E3B,#00A651)", legado: true },
  { id: "amanhecer", label: "Amanhecer", css: "linear-gradient(160deg,#FFDF00,#FF6B5B)", legado: true },
  { id: "papel", label: "Papel", css: "linear-gradient(160deg,#FAF9F6,#E8DDC4)", legado: true },
  { id: "noite", label: "Noite", css: "linear-gradient(160deg,#111111,#2E2E2E)", legado: true },
  { id: "cerrado", label: "Cerrado", css: "linear-gradient(160deg,#C9DFC9,#009C3B)", legado: true },
];

export function coverProblem(file: { type: string; size: number }): string | null {
  if (!ehFoto(file.type)) return "Escolha uma imagem.";
  return file.size > MAX_COVER_BYTES ? "Essa imagem é grande demais." : null;
}

export function coverPath(
  userId: string,
  slot: CoverSlot,
  target: "perfil" | number,
  type: string,
  now = Date.now(),
) {
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  return `${userId}/${target === "perfil" ? "perfil" : "teia-" + target}-${slot}-${now}.${ext}`;
}

/** Um valor guardado pode ser um plano de fundo pronto ou um arquivo enviado. */
export function isPreset(value: string): boolean {
  return PRESET_BACKGROUNDS.some((p) => p.id === value);
}

/** Estilo pronto para aplicar: gradiente da nommi ou a foto enviada. */
/**
 * Um endereço pronto (http, data, blob) se usa como está. Só caminho de
 * arquivo do armazenamento passa por publicUrl — senão um id vira URL quebrada.
 */
export function enderecoDaImagem(valor: string): string {
  if (!valor) return "";
  if (/^(https?:|data:|blob:|\/assets\/)/.test(valor)) return valor;
  return valor.includes("/") ? publicUrl(valor) : "";
}

export function coverStyle(value: string): {
  background?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
} {
  if (!value) return {};
  const preset = PRESET_BACKGROUNDS.find((p) => p.id === value);
  if (preset) return { background: preset.css };
  const src = enderecoDaImagem(value);
  if (!src) return {};
  return {
    backgroundImage: `url(${src})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

export function publicUrl(path: string): string {
  if (!path) return "";
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Envia a imagem e devolve o caminho guardado, ou null se falhar. */
export async function uploadCover(
  userId: string,
  slot: CoverSlot,
  target: "perfil" | number,
  file: File,
) {
  if (coverProblem(file)) return null;
  // Sempre pelo canvas: converte o HEIC do iPhone e reduz a foto de 12 MP
  // que ninguém precisa carregar para ver uma capa.
  const pronta = await fotoParaEnviar(file);
  if (!pronta) return null;
  const path = coverPath(userId, slot, target, "image/jpeg");
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, pronta, { contentType: "image/jpeg", upsert: true });
  return error ? null : path;
}

export async function saveProfileCover(userId: string, slot: CoverSlot, value: string) {
  const { error } = await supabase
    .from("profiles")
    .update(slot === "cover" ? { cover_path: value } : { background_path: value })
    .eq("id", userId);
  return !error;
}

export async function saveTeiaCover(teiaId: number, slot: CoverSlot, value: string) {
  const { error } = await supabase
    .from("teias")
    .update(slot === "cover" ? { cover_path: value } : { background_path: value })
    .eq("id", teiaId);
  return !error;
}

/** Capa e plano de fundo de uma tribo, lidos do servidor, com o enquadre da capa. */
export function useTeiaCovers(teiaId: number | null) {
  const [cover, setCover] = useState("");
  const [background, setBackground] = useState("");
  const [focoCapa, setFocoCapa] = useState<Enquadramento>(CENTRO);
  const load = useCallback(async () => {
    if (teiaId == null) return;
    const { data } = await supabase
      .from("teias")
      .select("cover_path,background_path,cover_x,cover_y")
      .eq("id", teiaId)
      .maybeSingle();
    const d = data as {
      cover_path?: string;
      background_path?: string;
      cover_x?: number | null;
      cover_y?: number | null;
    } | null;
    setCover(d?.cover_path ?? "");
    setBackground(d?.background_path ?? "");
    if (d && d.cover_x != null && d.cover_y != null) setFocoCapa({ x: d.cover_x, y: d.cover_y });
  }, [teiaId]);
  useEffect(() => {
    void load();
  }, [load]);
  return { cover, background, setCover, setBackground, focoCapa, reload: load };
}
