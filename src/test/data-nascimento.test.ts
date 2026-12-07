import { describe, expect, it } from "vitest";
import { anosDaLista, nascimentoCompleto } from "@/components/friends/data-nascimento";
import { essentialDetails } from "@/lib/nommi-access";

describe("data de nascimento", () => {
  it("a lista começa no ano corrente e vira sozinha com o calendário", () => {
    expect(anosDaLista(new Date(2026, 11, 7))[0]).toBe(2026);
    expect(anosDaLista(new Date(2027, 0, 1))[0]).toBe(2027);
    expect(anosDaLista(new Date(2026, 11, 7)).at(-1)).toBe(1926);
  });
  it("nunca tem ano futuro", () => {
    const hoje = new Date(2026, 5, 1);
    expect(Math.max(...anosDaLista(hoje))).toBeLessThanOrEqual(hoje.getFullYear());
  });
  it("só aceita data completa", () => {
    expect(nascimentoCompleto("2000-05-09")).toBe(true);
    expect(nascimentoCompleto("")).toBe(false);
  });
  it("quem tem menos de 18 anos continua barrada pela validação", () => {
    const r = essentialDetails({ nickname: "Ana", birthday: "2026-03-01" }, new Date(2026, 11, 7));
    expect(r.data).toBeUndefined();
    expect(r.error).toMatch(/18 anos/);
  });
});
