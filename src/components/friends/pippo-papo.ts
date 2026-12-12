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
      ["E aí! Chegou na hora boa.", "Quer achar pessoas novas ou ver o que rola na sua tribo?"],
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
      ["Que bom! Isso me deixa animado.", "Conta para alguém que a nommi é melhor com mais pessoas."],
      ["Boa! Vou guardar essa.", "Quer convidar alguém para ir junto?"],
    ],
    sugere: ["convidar"],
  },
  {
    palavras: ["triste", "chateada", "chateado", "desanimada", "desanimado", "cansada", "cansado"],
    versoes: [
      [
        "Poxa, sinto muito.",
        "Se quiser, um rolê leve com pessoas novas ajuda a mudar o clima. Sem pressa, tá?",
      ],
    ],
  },
  {
    palavras: ["fim de semana", "fds", "final de semana", "hoje a noite", "sexta", "sabado", "domingo", "feriado"],
    versoes: [
      [
        "Dia bom para achar programa.",
        "Nos rolês das suas tribos você vê o que já tem hora e lugar, e no Descobrir aparece tribo nova.",
      ],
      [
        "Fim de semana combina com rolê.",
        "Se nenhum te chamar, você mesma pode marcar um na sua tribo.",
      ],
    ],
    sugere: ["role", "tribo"],
  },
  {
    palavras: ["namoro", "namorar", "paquera", "crush", "date", "ficar com alguem", "romance", "pegar alguem"],
    versoes: [
      [
        "A nommi é de amizade, não de namoro.",
        "Se alguém vier com outra intenção e te incomodar, no perfil da pessoa tem Bloquear e Denunciar nos três pontinhos.",
      ],
    ],
  },
  {
    palavras: ["denunciar", "bloquear", "assedio", "assediando", "golpe", "estranho", "estranha", "incomodando", "desconfortavel", "perfil falso", "fake", "me senti mal"],
    versoes: [
      [
        "Sua segurança vem primeiro.",
        "No perfil da pessoa, toque nos três pontinhos: tem Bloquear e Denunciar. A denúncia vai para a moderação.",
        "Dentro de uma tribo, a dona da tribo também pode remover a pessoa.",
      ],
      [
        "Isso não é para acontecer por aqui.",
        "Bloqueia na hora, pelo perfil da pessoa (três pontinhos, Bloquear) e, se quiser, denuncia ali mesmo. A moderação recebe.",
      ],
    ],
  },
  {
    palavras: ["foto de perfil", "foto do perfil", "sem foto", "botar foto", "colocar foto", "trocar foto", "mudar foto", "minha foto"],
    versoes: [
      [
        "Perfil com foto recebe bem mais resposta.",
        "Em Perfil, toque na sua foto para colocar uma. Dá para ajustar o enquadramento antes de salvar.",
      ],
    ],
    sugere: ["match"],
  },
  {
    palavras: ["plano", "planos", "pro", "premium", "assinatura", "quanto custa", "preco", "gratis", "de graca", "cobranca"],
    versoes: [
      [
        "A nommi começa grátis.",
        "A comparação entre Grátis e Pro está em Planos, com tudo explicado antes de qualquer cobrança.",
      ],
    ],
  },
  {
    palavras: ["anfitriao", "anfitria", "parceria", "parceiro", "meu bar", "meu cafe", "meu estudio", "meu restaurante", "meu espaco", "divulgar meu"],
    versoes: [
      [
        "Anfitrião é quem tem um espaço, tipo bar, café ou estúdio, e recebe rolês das tribos.",
        "Existe um painel do anfitrião para apresentar o lugar e sugerir encontros. Pela Ajuda, a equipe também atende.",
      ],
    ],
  },
  {
    palavras: ["convidar", "chamar amiga", "chamar amigo", "trazer amiga", "trazer alguem", "convite"],
    versoes: [
      [
        "A nommi fica melhor com a sua turma.",
        "Em Convidar você manda o convite direto para as suas amizades.",
      ],
      [
        "Chama alguém que até o primeiro rolê fica mais fácil.",
        "O convite fica em Convidar, no menu.",
      ],
    ],
    sugere: ["convidar"],
  },
  {
    palavras: ["nao respondeu", "nao responde", "me deixou no vacuo", "visualizou e nao respondeu", "demora para responder", "sumiu", "conversa morreu"],
    versoes: [
      [
        "Acontece, e não é culpa sua.",
        "Se quiser, manda uma segunda mensagem leve. Se não vier resposta, segue para a próxima conexão, que tem muitas pessoas legais por aqui.",
      ],
      [
        "No começo todo mundo enrola um pouco.",
        "Uma pergunta simples sobre um interesse em comum costuma destravar a conversa.",
      ],
    ],
    sugere: ["match"],
  },
  {
    palavras: ["primeiro role", "encontrar pessoalmente", "encontro pessoal", "medo de ir", "ir sozinha", "ir sozinho", "seguro ir", "e seguro", "primeira vez"],
    versoes: [
      [
        "Para o primeiro rolê: lugar público, de dia, e avisa alguém que você vai.",
        "Rolê de tribo é melhor ainda, porque você não é a única pessoa nova.",
      ],
      [
        "Receio de primeira vez é normal.",
        "Vai em rolê de tribo, em lugar público e com hora marcada. Se der, combina de chegar junto com alguém da tribo.",
      ],
    ],
    sugere: ["role"],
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
  "Faz sentido? Se não, pergunta de outro jeito que eu tento de novo.",
  "Quer que eu te leve até lá? É só tocar no link.",
];
export const puxaConversa = (sorteio = Math.random()) =>
  PUXA_CONVERSA[Math.min(PUXA_CONVERSA.length - 1, Math.floor(sorteio * PUXA_CONVERSA.length))] ?? "";

/**
 * "Não sei" com mais de uma versão: honesto, sem inventar, e sempre deixa um
 * próximo passo. `sorteio` escolhe a versão, para o teste ser previsível.
 */
export const NAO_SEI_VERSOES: string[][] = [
  NAO_SEI_CONVERSADOR,
  [
    "Essa eu não sei, e não vou chutar.",
    "O que eu sei de cor: tribos, rolês, matches, perfil e limites. Quer algum desses?",
    "O resto, a Ajuda no menu resolve com a equipe.",
  ],
  [
    "Boa pergunta. Minha resposta honesta: não sei.",
    "Mas se for sobre usar a nommi, eu provavelmente sei. Tenta com outras palavras?",
  ],
];
export const naoSeiConversador = (sorteio = Math.random()): string[] =>
  NAO_SEI_VERSOES[Math.min(NAO_SEI_VERSOES.length - 1, Math.floor(sorteio * NAO_SEI_VERSOES.length))] ??
  NAO_SEI_CONVERSADOR;

/** "Sim", "quero", "bora": a pessoa aceitou a sugestão anterior. */
export const aceitaContinuar = (texto: string): boolean =>
  ["sim", "quero", "bora", "pode ser", "ok", "beleza", "claro", "vamos", "aceito", "isso"].includes(
    limpa(texto),
  );

