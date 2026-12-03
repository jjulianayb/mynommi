/**
 * Camada de conversa do Pippo: papo com várias versões, sugestões depois do papo,
 * pergunta que puxa a conversa e um "não sei" que não deixa a pessoa parada.
 * Mora em components porque é voz de tela; as respostas de regra continuam em
 * src/lib/pippo-respostas.ts (do Claude), que este arquivo só lê.
 */
import { respostaPorId } from "@/lib/pippo-respostas";

const limpa = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const NAO_SEI_CONVERSADOR = [
  "Essa me pegou, e prefiro não inventar.",
  "Mas posso te ajudar com tribos, rolês, matches e limites. Qual desses te interessa?",
  "Para o resto, a Ajuda no menu tem mais.",
];

/**
 * Conversa fiada: o Pippo puxa papo, mas só sobre o que o app sabe.
 * Cada assunto tem mais de uma versão, para ele não repetir a mesma frase.
 * Nada aqui promete o que o app não faz e nada fala dos assuntos da régua de voz.
 */
type Papo = { palavras: string[]; versoes: string[][]; sugere?: string[] };

const PAPO: Papo[] = [
  {
    palavras: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "eai", "opa", "e ai", "hey"],
    versoes: [
      ["Opa, que bom te ver por aqui!", "Hoje você está mais para tribo nova ou para rolê marcado?"],
      ["Oi! Pippo na área.", "Me conta: o que te trouxe na nommi hoje?"],
      ["E aí! Chegou na hora boa.", "Quer achar gente nova ou ver o que rola na sua tribo?"],
    ],
    sugere: ["tribo", "match", "role"],
  },
  {
    palavras: ["tudo bem", "como vai", "como voce esta", "como esta", "tudo bom", "como voce ta"],
    versoes: [
      ["Tudo certo por aqui, obrigado por perguntar.", "E você, como foi o dia?"],
      ["Bem! Passei o dia olhando tribos novas.", "E você, tá procurando o quê hoje?"],
    ],
  },
  {
    palavras: ["obrigado", "obrigada", "valeu", "brigado", "brigada"],
    versoes: [
      ["Imagina, é meu trabalho e meu hobby.", "Qualquer coisa, é só chamar."],
      ["Por nada! Fico feliz de ajudar.", "Se bater outra dúvida, tô aqui."],
    ],
  },
  {
    palavras: ["tchau", "ate mais", "flw", "falou", "ate logo"],
    versoes: [["Até mais! Vai lá fazer amizade."], ["Até logo! Me chama quando quiser."]],
  },
  {
    palavras: ["quem e voce", "quem e vc", "quem voce e", "seu nome", "pippo", "o que voce faz"],
    versoes: [
      [
        "Sou o Pippo, o guia da nommi.",
        "Te mostro onde as coisas ficam, explico as regras e puxo conversa.",
      ],
    ],
    sugere: ["tribo", "match"],
  },
  {
    palavras: ["robo", "ia", "inteligencia artificial", "chatgpt", "e de verdade", "voce e real"],
    versoes: [
      [
        "Sou um personagem do app, não uma pessoa.",
        "Respondo o que a nommi já sabe e, se eu não souber, digo que não sei.",
      ],
    ],
  },
  {
    palavras: ["timida", "timido", "vergonha", "sem graca", "nao conheco ninguem", "sozinha", "sozinho"],
    versoes: [
      [
        "Todo mundo começa assim, e na nommi ninguém chega sozinho no escuro.",
        "Entrar numa tribo do seu gosto é o jeito mais leve de começar.",
      ],
      [
        "Vergonha no começo é normal.",
        "Uma tribo pequena e um rolê de tarde costumam ser a entrada mais tranquila.",
      ],
    ],
    sugere: ["tribo", "role"],
  },
  {
    palavras: ["entediada", "entediado", "sem nada pra fazer", "to com tedio", "tenho tempo livre", "o que fazer"],
    versoes: [
      [
        "Tédio tem cura: dá uma olhada nos rolês perto de você.",
        "Se não tiver nenhum que te chame, que tal marcar o seu?",
      ],
    ],
    sugere: ["role", "tribo"],
  },
  {
    palavras: ["piada", "me conta uma", "me faz rir", "conta uma coisa"],
    versoes: [
      ["Minha melhor piada é um app de amizade que ainda não tem a sua tribo.", "Vai lá e muda isso."],
      ["Sabe o que o Pippo disse para a tribo vazia?", "Calma, a primeira pessoa chega logo."],
    ],
  },
  {
    palavras: ["feliz", "adorei", "amei", "gostei", "legal", "massa", "show"],
    versoes: [
      ["Que bom! Isso me deixa animado.", "Conta para uma amiga que a nommi é melhor com mais gente."],
      ["Boa! Vou guardar essa.", "Quer convidar alguém para ir junto?"],
    ],
    sugere: ["convidar"],
  },
  {
    palavras: ["triste", "chateada", "chateado", "desanimada", "desanimado", "cansada", "cansado"],
    versoes: [
      [
        "Poxa, sinto muito.",
        "Se quiser, um rolê leve com gente nova ajuda a mudar o clima. Sem pressa, tá?",
      ],
    ],
  },
];

/** Respostas de papo; `sorteio` (0 a 1) escolhe a versão, para o teste ser previsível. */
export function papoPara(texto: string, sorteio = Math.random()): string[] | null {
  const t = " " + limpa(texto) + " ";
  for (const p of PAPO) {
    if (p.palavras.some((w) => t.includes(" " + w + " "))) {
      return p.versoes[Math.min(p.versoes.length - 1, Math.floor(sorteio * p.versoes.length))] ?? null;
    }
  }
  return null;
}

/** Sugestões de continuação de um papo, quando existem (ids de RESPOSTAS_DO_PIPPO). */
export function sugestoesDoPapo(texto: string): string[] {
  const t = " " + limpa(texto) + " ";
  const p = PAPO.find((x) => x.palavras.some((w) => t.includes(" " + w + " ")));
  return (p?.sugere ?? []).filter((id) => respostaPorId(id));
}

/** Fecha uma resposta com uma pergunta, para a conversa seguir. Varia pelo sorteio. */
export const PUXA_CONVERSA = [
  "Isso ajudou ou quer ver outra coisa?",
  "Quer que eu te mostre o próximo passo?",
  "Quer saber mais alguma coisa por aqui?",
];
export const puxaConversa = (sorteio = Math.random()) =>
  PUXA_CONVERSA[Math.min(PUXA_CONVERSA.length - 1, Math.floor(sorteio * PUXA_CONVERSA.length))] ?? "";

