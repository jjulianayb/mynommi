/**
 * Para onde o checkout pode voltar depois de pagar.
 *
 * A URL vem do navegador, então quem chama a função poderia mandar a
 * pessoa para um site de golpe logo depois do pagamento de verdade.
 * Só volta para a própria nommi. No sandbox (teste) também vale o
 * preview do Lovable e o localhost, que é onde a Ju testa a compra.
 */
export function validarReturnUrl(
  returnUrl: string,
  environment: "sandbox" | "live",
): string {
  let url: URL;
  try {
    url = new URL(returnUrl);
  } catch {
    throw new Error("returnUrl inválida");
  }
  const host = url.hostname.toLowerCase();
  const producao =
    url.protocol === "https:" &&
    (host === "nommi.com.br" || host === "www.nommi.com.br");
  const teste =
    environment === "sandbox" &&
    ((url.protocol === "https:" && host.endsWith(".lovable.app")) ||
      (url.protocol === "http:" &&
        (host === "localhost" || host === "127.0.0.1")));
  if (!producao && !teste) throw new Error("returnUrl não permitida");
  return url.toString();
}
