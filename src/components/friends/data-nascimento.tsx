import { useMemo, useState } from "react";
import "./data-nascimento.css";

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/** Quantos anos para trás a lista mostra, contando a partir do ano corrente. */
const ANOS_NA_LISTA = 100;

/**
 * Último ano da lista: o ano corrente, calculado da data de hoje. Vira 2027
 * sozinho em 1º de janeiro, sem ninguém mexer. A trava de 18 anos fica na
 * validação do cadastro (essentialDetails), que mostra o aviso.
 */
export function ultimoAnoDaLista(hoje = new Date()): number {
  return hoje.getFullYear();
}

export function anosDaLista(hoje = new Date()): number[] {
  const fim = ultimoAnoDaLista(hoje);
  return Array.from({ length: ANOS_NA_LISTA + 1 }, (_, i) => fim - i);
}

function diasNoMes(ano: number, mes: number): number {
  return new Date(ano, mes, 0).getDate();
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Data de nascimento em três listas (dia, mês, ano). Só anos até o corrente,
 * nada de futuro.
 * O valor volta no formato AAAA-MM-DD, igual ao input de data de antes.
 */
export function DataNascimento({
  value,
  onChange,
  idPrefix = "nasc",
}: {
  value: string;
  onChange: (v: string) => void;
  idPrefix?: string;
}) {
  const inicial: [number, number, number] = /^(\d{4})-(\d{2})-(\d{2})$/.test(value)
    ? [Number(value.slice(0, 4)), Number(value.slice(5, 7)), Number(value.slice(8, 10))]
    : [0, 0, 0];
  // Guarda as partes escolhidas; só avisa quem usa quando as três estão prontas.
  const [partes, setPartes] = useState<[number, number, number]>(inicial);
  const [ano, mes, dia] = partes;

  const anos = useMemo(() => anosDaLista(), []);

  function atualizar(a: number, m: number, d: number) {
    if (a && m && d > diasNoMes(a, m)) d = diasNoMes(a, m);
    setPartes([a, m, d]);
    onChange(a && m && d ? `${a}-${pad(m)}-${pad(d)}` : "");
  }

  const maxDia = ano && mes ? diasNoMes(ano, mes) : 31;

  return (
    <div className="data-nascimento" role="group" aria-label="Data de nascimento">
      <select
        id={`${idPrefix}-dia`}
        aria-label="Dia"
        className="input"
        value={dia || ""}
        onChange={(e) => atualizar(ano, mes, Number(e.target.value))}
      >
        <option value="">Dia</option>
        {Array.from({ length: maxDia }, (_, i) => i + 1).map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <select
        id={`${idPrefix}-mes`}
        aria-label="Mês"
        className="input"
        value={mes || ""}
        onChange={(e) => atualizar(ano, Number(e.target.value), dia)}
      >
        <option value="">Mês</option>
        {MESES.map((nome, i) => (
          <option key={nome} value={i + 1}>{nome}</option>
        ))}
      </select>
      <select
        id={`${idPrefix}-ano`}
        aria-label="Ano"
        className="input"
        autoComplete="bday-year"
        value={ano || ""}
        onChange={(e) => atualizar(Number(e.target.value), mes, dia)}
      >
        <option value="">Ano</option>
        {anos.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
    </div>
  );
}

/** Só vale quando as três partes estão escolhidas. */
export function nascimentoCompleto(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(v);
}
