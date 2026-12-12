import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validarReturnUrl } from "@/lib/checkout-return";

/** Avisos de segurança do Lovable de 12/12/2026 (migração 0074). */
const sql = readFileSync(
  "drizzle/migrations/0074_seguranca_avisos.sql",
  "utf8",
);

describe("migração 0074", () => {
  it("consulta sobre outra pessoa só responde sobre quem chamou", () => {
    for (const nome of [
      "is_teia_member",
      "pode_criar_role_na_tribo",
      "is_blocked_between",
      "sao_amigos",
      "pode_falar_na_tribo",
      "estive_no_role",
      "pode_declarar_presenca",
    ]) {
      expect(sql).toContain(`FUNCTION public.${nome}`); }
    }
    expect(sql).toContain("auth.uid() IN (_a, _b)");
    expect(sql).toContain(
      "REVOKE ALL ON FUNCTION public.pode_ganhar_estrela(uuid) FROM PUBLIC, anon, authenticated",
    );
  });

  it("vídeo de amigo entra pendente", () => {
    expect(sql).toContain("status = 'pendente'");
  });

  it("figurinha do Pippo é cobrada no INSERT", () => {
    expect(sql).toContain("NEW.sticker BETWEEN 24 AND 52");
    for (const tabela of ["direct_messages", "teia_messages", "posts"]) {
      expect(sql).toContain(`BEFORE INSERT ON public.${tabela}`); }
    }
    expect(sql).toContain(
      "REVOKE ALL ON FUNCTION public.gastar_figurinha() FROM PUBLIC, anon, authenticated",
    );
  });

  it("código de resgate forte e limite de tentativas", () => {
    expect(sql).toContain("gen_random_uuid");
    expect(sql).not.toContain("md5(random()::");
    expect(sql).toContain("codigo_tentativas_falhas");
    expect(sql).toContain("muitas_tentativas");
  });
});

describe("validarReturnUrl", () => {
  it("aceita a própria nommi em produção", () => {
    expect(validarReturnUrl("https://nommi.com.br/carteira", "live")).toContain(
      "nommi.com.br",
    );
    expect(
      validarReturnUrl("https://www.nommi.com.br/carteira", "live"),
    ).toContain("www.nommi.com.br");
  });

  it("recusa site de fora em produção", () => {
    expect(() => validarReturnUrl("https://golpe.example/x", "live")).toThrow();
    expect(() =>
      validarReturnUrl("https://nommi.com.br.golpe.example/x", "live"),
    ).toThrow();
    expect(() => validarReturnUrl("http://nommi.com.br/x", "live")).toThrow();
  });

  it("preview e localhost só no sandbox", () => {
    expect(
      validarReturnUrl("https://algo.lovable.app/carteira", "sandbox"),
    ).toContain("lovable.app");
    expect(() =>
      validarReturnUrl("https://algo.lovable.app/carteira", "live"),
    ).toThrow();
    expect(validarReturnUrl("http://localhost:5173/carteira", "sandbox")).toContain(
      "localhost",
    );
  });
});
