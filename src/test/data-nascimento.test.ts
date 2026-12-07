import { describe, expect, it } from "vitest";
import { ultimoDiaPermitido, nascimentoCompleto } from "@/components/friends/data-nascimento";

describe("data de nascimento", () => {
  it("o ano mais novo da lista é o de quem faz 18 neste ano", () => {
    expect(ultimoDiaPermitido(new Date(2026, 11, 7)).getFullYear()).toBe(2008);
  });
  it("só aceita data completa", () => {
    expect(nascimentoCompleto("2000-05-09")).toBe(true);
    expect(nascimentoCompleto("")).toBe(false);
  });
});
