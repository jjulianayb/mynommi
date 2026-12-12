/**
 * O Pippo responde com texto escrito pela nommi, sem IA e sem custo por mensagem.
 * Cada resposta repete o que o app já diz em outra tela; se uma regra mudar lá,
 * muda aqui. O que não existe no app não entra: quando ele não sabe, diz que não sabe.
 */
import { MATCHES_GRATIS, PERFIS_GRATIS_POR_DIA, PERFIS_PRO_POR_DIA, TRIBOS_PRO } from "./plano";

export type RespostaDoPippo = {
  id: string;
  pergunta: string;
  resposta: string;
  /** Palavras que levam a esta resposta quando a pessoa escreve livre (sem acento). */
  palavras: string[];
  /** Abertura curta e leve, antes da resposta. */
  abre: string;
  /** Perguntas que fazem sentido logo depois desta. */
  depois: string[];
  ir?: {
    to:
      | "/descobrir"
      | "/grupos"
      | "/perfil"
      | "/convites"
      | "/convidar"
      | "/ajuda"
      | "/notificacoes"
      | "/radar";
    rotulo: string;
  };
};

export const RESPOSTAS_DO_PIPPO: RespostaDoPippo[] = [
  // --- Respostas de caminho (18/11) -------------------------------------
  // A Ana Flávia perguntou "como editar minha tribo?" e o Pippo explicou o
  // que é uma tribo. Explicação no lugar de caminho é a pior resposta
  // possível: ela já sabia o que era, queria saber onde ficava o botão.
  // Estas respostas dizem **o caminho**, na ordem dos toques, e por isso as
  // palavras-chave compostas valem o dobro no casamento — senão "editar
  // minha tribo" cai na resposta de "o que é tribo".
  {
    id: "editar-tribo",
    abre: "Essa é no caminho curto.",
    depois: ["capa-tribo", "editar-post", "tribo"],
    pergunta: "Como edito minha tribo?",
    resposta:
      "Abra a sua tribo em Tribos e toque em Editar minha tribo. Lá você muda nome, o que a tribo é, as regras dela e quem pode criar rolê. Só quem criou a tribo vê esse botão.",
    // Só frases que trazem "tribo" junto. "editar" e "edito" soltos ficaram
    // de fora de propósito: com eles, "como edito ou apago uma publicação
    // minha" empatava aqui e caía na resposta errada pela ordem da lista.
    palavras: [
      "editar minha tribo",
      "edito minha tribo",
      "editar a tribo",
      "edito a tribo",
      "editar tribo",
      "editar grupo",
      "mudar minha tribo",
      "mudar a tribo",
      "configurar tribo",
      "alterar tribo",
      "ajustes da tribo",
    ],
    ir: { to: "/grupos", rotulo: "Ir para Tribos" },
  },
  {
    id: "capa-tribo",
    abre: "Capa boa muda a cara da tribo.",
    depois: ["editar-tribo", "pagina", "tribo"],
    pergunta: "Como troco a capa da tribo?",
    resposta:
      "Abra a sua tribo, toque em Editar minha tribo e escolha a capa ali. Dá para enviar uma foto ou pegar uma das prontas, e você ajusta o enquadramento antes de salvar.",
    palavras: [
      "capa da tribo",
      "trocar a capa",
      "troco a capa",
      "mudar a capa",
      "foto da tribo",
      "imagem da tribo",
      "capa",
      "fundo da tribo",
    ],
    ir: { to: "/grupos", rotulo: "Ir para Tribos" },
  },
  {
    id: "editar-post",
    abre: "Dá para arrumar depois de publicado, sim.",
    depois: ["editar-tribo", "ver-avisos", "tribo"],
    pergunta: "Como edito ou apago uma publicação minha?",
    resposta:
      "Na sua própria publicação, toque nos três pontinhos no canto dela: aparecem Editar e Apagar. Vale para o que você escreveu na tribo também. Quando você edita, fica marcado que foi editado.",
    palavras: [
      "editar publicacao",
      "editar minha publicacao",
      "apago uma publicacao",
      "apagar publicacao",
      "apagar minha publicacao",
      "editar post",
      "apagar post",
      "apagar minha mensagem",
      "editar mensagem",
      "excluir publicacao",
      "excluir post",
      "publicacao",
      "postagem",
      "apago",
    ],
  },
  {
    id: "ver-avisos",
    abre: "O sininho é ali em cima.",
    depois: ["editar-post", "match", "tribo"],
    pergunta: "Onde vejo minhas notificações?",
    resposta:
      "Toque no sininho no alto da tela. Lá está quem entrou nas suas tribos, quem comentou e os matches. Tocar num aviso te leva direto para onde ele aconteceu.",
    palavras: [
      "ver notificacoes",
      "minhas notificacoes",
      "vejo minhas notificacoes",
      "onde vejo os avisos",
      "sininho",
      "sino",
      "notificacoes",
    ],
    ir: { to: "/notificacoes", rotulo: "Ver meus avisos" },
  },
  {
    id: "onde-roles",
    abre: "Rolê fica guardadinho no menu.",
    depois: ["tribo", "editar-tribo", "match"],
    pergunta: "Onde ficam os rolês?",
    resposta:
      "Abra o menu no canto da tela: lá estão Rolês, Radar, Meus amigos e Clube. Rolê também aparece dentro de cada tribo, na aba Rolês.",
    // "role" e "encontro" soltos ficaram de fora: com eles, "como marco um
    // rolê?" empatava aqui e roubava a resposta de como criar um.
    palavras: [
      "onde ficam os roles",
      "onde estao os roles",
      "onde fica os roles",
      "achar role",
      "achar os roles",
      "roles",
      "menu lateral",
    ],
  },

  {
    id: "instalar",
    abre: "Dica de ouro: deixa a nommi na tela do celular.",
    depois: ["tribo", "match", "limite"],
    pergunta: "Como coloco a nommi na tela do celular?",
    resposta:
      "No iPhone: toque em Compartilhar no Safari e escolha Adicionar à Tela de Início. No Android: toque nos três pontinhos e escolha Instalar aplicativo. Aí a nommi vira um ícone, igual a um app.",
    palavras: ["instalar", "instalo", "tela", "icone", "app", "aplicativo", "celular", "iphone", "android", "inicio"],
  },
  {
    id: "avisos",
    abre: "Dá para ficar por dentro sem abrir o app.",
    depois: ["instalar", "match", "tribo"],
    pergunta: "Como recebo as novidades no celular?",
    resposta:
      "Com a nommi instalada na tela inicial, eu te aviso quando chegar algo novo. É só tocar em Ativar avisos quando eu oferecer. Você liga e desliga quando quiser.",
    palavras: ["notificacao", "notificacoes", "aviso", "avisos", "novidade", "novidades", "alerta", "alertas", "push", "novidades no celular"],
  },
  {
    id: "match",
    abre: "Essa eu sei de olho fechado.",
    depois: ["limite", "pagina", "tribo"],
    pergunta: "Como funciona o match?",
    resposta:
      "Você vê uma pessoa por vez, com os interesses dela. Diz se quer conhecer ou passa. Se os dois quiserem, viram amizade na hora e a conversa abre.",
    palavras: ["match", "curtir", "conhecer", "descobrir", "amizade", "passar"],
    ir: { to: "/descobrir", rotulo: "Ir para Descobrir" },
  },
  {
    id: "limite",
    abre: "Boa, vamos de conta rápida.",
    depois: ["match", "criar-tribo", "tribo"],
    pergunta: "Quantas pessoas vejo por dia?",
    resposta: `No plano grátis são ${PERFIS_GRATIS_POR_DIA} apresentações por dia e até ${MATCHES_GRATIS} matches. No Pro são ${PERFIS_PRO_POR_DIA} por dia e o match não tem teto. Amanhã vêm pessoas novas.`,
    palavras: ["dia", "quantas", "limite", "acabou", "acabaram", "gratis", "pro", "teto", "plano"],
  },
  {
    id: "tribo",
    abre: "Tribo é a minha parte favorita.",
    depois: ["entrar", "segredo", "role"],
    pergunta: "O que é uma tribo?",
    resposta:
      "Tribo são pessoas com algo em comum: café, trilha, jogos, maternidade. Você entra pelo interesse, não por estar sozinha. Dentro dela tem conversa que só quem está lá vê.",
    palavras: ["tribo", "tribos", "grupo", "grupos", "comunidade"],
    ir: { to: "/grupos", rotulo: "Ver as tribos" },
  },
  {
    id: "entrar",
    abre: "Fácil, é um toque só.",
    depois: ["segredo", "role", "criar-tribo"],
    pergunta: "Como entro numa tribo?",
    resposta:
      "Abra Tribos, escolha uma das abertas e toque em Entrar. Sair também é simples, é só tocar em Sair.",
    palavras: ["entrar", "entro", "participar", "sair", "entro numa", "entrar numa", "entrar na"],
    ir: { to: "/grupos", rotulo: "Ver as tribos" },
  },
  {
    id: "segredo",
    abre: "Aqui é cofre, ninguém fala.",
    depois: ["tribo", "role", "convidar"],
    pergunta: "O que é o “Só entre nós”?",
    resposta:
      "Cada tribo tem um espaço onde o que se escreve some sozinho e não sai do grupo. Só quem está na tribo vê.",
    palavras: ["segredo", "secreto", "sumir", "some", "privado", "entre nos", "so entre"],
  },
  {
    id: "role",
    abre: "Sextou mesmo, né?",
    depois: ["convidar", "entrar", "pagina"],
    pergunta: "Como marco um rolê?",
    resposta:
      "Alguém abre um rolê com dia, lugar e vagas, e quem quiser diz “Quero ir”. É opcional. Para abrir um, toque no botão do meio e escolha “Criar rolê aberto”.",
    palavras: ["role", "roles", "encontro", "marcar", "evento", "quero ir"],
    ir: { to: "/convites", rotulo: "Ver rolês abertos" },
  },
  {
    id: "convidar",
    abre: "Quanto mais pessoas boas, melhor.",
    depois: ["role", "pagina", "tribo"],
    pergunta: "Como chamo alguém para a nommi?",
    resposta: "Toque no botão do meio e escolha “Chamar minha tribo”. Você manda o convite por lá.",
    palavras: ["convidar", "convite", "chamar", "chamo", "alguem", "amiga", "amigo", "indicar"],
    ir: { to: "/convidar", rotulo: "Chamar minha tribo" },
  },
  {
    id: "pagina",
    abre: "Capricha que a primeira impressão conta.",
    depois: ["match", "tribo", "limite"],
    pergunta: "Como deixo minha página mais atraente?",
    resposta:
      "Em Meu nommi, coloque sua foto, sua capa, seus interesses e o que você está procurando. É por ela que alguém decide se quer te conhecer.",
    palavras: ["pagina", "perfil", "foto", "capa", "interesses", "bio", "editar"],
    ir: { to: "/perfil", rotulo: "Abrir Meu nommi" },
  },
  {
    id: "criar-tribo",
    abre: "Já pensando em fundar a sua?",
    depois: ["tribo", "entrar", "limite"],
    pergunta: "Posso criar uma tribo?",
    resposta: `Quem tem Pro pode criar até ${TRIBOS_PRO} tribos. No plano grátis você pode entrar em todas as tribos abertas.`,
    palavras: ["criar", "crio", "nova tribo", "fundar", "criar uma", "posso criar"],
  },
];

export const BOAS_VINDAS_DO_PIPPO = [
  "Oi! Pippo na área.",
  "Te ajudo a se achar na nommi. Toca numa sugestão ou escreve a sua dúvida.",
];

/** As três sugestões do começo da conversa. */
export const COMECO_DO_PIPPO = ["match", "tribo", "limite"];

export const NAO_SEI_DO_PIPPO = [
  "Essa me pegou.",
  "Ainda não sei responder isso. Dá uma olhada na Ajuda, que lá tem mais.",
];

/** Conversa fiada: respostas curtas para quem só quer dar um oi. */
const PAPO: { palavras: string[]; baloes: string[] }[] = [
  {
    palavras: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "eai", "opa"],
    baloes: [
      "Opa, que bom te ver por aqui!",
      "Quer saber como a nommi funciona? É só tocar numa sugestão.",
    ],
  },
  {
    palavras: ["obrigado", "obrigada", "valeu", "brigado", "brigada"],
    baloes: ["Imagina, é meu trabalho e meu hobby.", "Qualquer coisa, é só chamar."],
  },
  { palavras: ["tchau", "ate mais", "flw", "falou"], baloes: ["Até mais! Vai lá fazer amizade."] },
  {
    palavras: ["quem e voce", "quem e vc", "quem voce e", "seu nome", "pippo"],
    baloes: [
      "Sou o Pippo, o ajudante da nommi.",
      "Respondo o que o app já sabe. O resto eu admito que não sei.",
    ],
  },
  {
    palavras: ["robo", "ia", "inteligencia artificial", "chatgpt"],
    baloes: [
      "Sou um ajudante de respostas prontas, escritas pela nommi.",
      "Não invento nada, só repito o que o app diz.",
    ],
  },
];

export function papoPara(texto: string): string[] | null {
  const t = " " + limpa(texto) + " ";
  for (const p of PAPO) if (p.palavras.some((w) => t.includes(" " + w + " "))) return p.baloes;
  return null;
}

/** Quebra um texto em balões curtos, por frase, sem passar de ~110 caracteres cada. */
export function baloes(texto: string, max = 110): string[] {
  const frases = texto.match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g)?.map((f) => f.trim()) ?? [texto];
  const out: string[] = [];
  for (const f of frases) {
    const ult = out[out.length - 1];
    if (ult && (ult + " " + f).length <= max) out[out.length - 1] = ult + " " + f;
    else out.push(f);
  }
  return out;
}

export const respostaPorId = (id: string) => RESPOSTAS_DO_PIPPO.find((r) => r.id === id) ?? null;

const limpa = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A resposta mais parecida com o que a pessoa escreveu, ou null se nada bate. */
export function respostaPara(texto: string): RespostaDoPippo | null {
  const t = " " + limpa(texto) + " ";
  if (t.trim().length < 2) return null;
  let melhor: RespostaDoPippo | null = null;
  let pontos = 0;
  for (const r of RESPOSTAS_DO_PIPPO) {
    let p = 0;
    for (const w of r.palavras) {
      if (t.includes(" " + w + " ") || (w.length >= 5 && t.includes(" " + w)))
        p += w.includes(" ") ? 2 : 1;
    }
    if (p > pontos) {
      pontos = p;
      melhor = r;
    }
  }
  return melhor;
}

export type TriboParaIndicar = {
  id: number;
  name: string;
  members: number;
  iAmMember: boolean;
  emComum: number;
};

/** O Pippo só indica tribo com pessoas (2 ou mais), que a pessoa ainda não tem e que não é a dele. */
export function indicarTribo(
  tribos: TriboParaIndicar[],
  idDaTriboDoPippo: number,
): TriboParaIndicar | null {
  const boas = tribos
    .filter((t) => !t.iAmMember && t.members >= 2 && t.id !== idDaTriboDoPippo)
    .sort((a, b) => b.emComum - a.emComum || b.members - a.members);
  return boas[0] ?? null;
}

/** Boas-vindas ativas: nome, uma dica de tribo real e a porta para o resto. */
export function boasVindasAtivas(nome: string, tribo: TriboParaIndicar | null): string[] {
  const oi = nome ? `Oi, ${nome}! Eu sou o Pippo e fiquei de olho na sua chegada.` : "Oi! Eu sou o Pippo.";
  if (!tribo) {
    return [oi, "Dá uma volta pelo Descobrir e, qualquer dúvida, é só me chamar."];
  }
  return [
    oi,
    `Uma dica: a tribo ${tribo.name} já tem ${tribo.members} pessoas conversando. Quer dar uma olhada?`,
  ];
}

/** O passo a passo certo para o aparelho de quem pergunta (ou aviso de que já está instalado). */
export function respostaDeInstalar(
  plataforma: "android" | "ios" | "desktop",
  instalado: boolean,
  passos: string[],
): string[] {
  if (instalado) return ["Você já está usando a nommi como app, então está tudo certo por aqui."];
  const nome = plataforma === "ios" ? "iPhone" : plataforma === "android" ? "Android" : "computador";
  return [`No ${nome} é rapidinho:`, ...passos.map((x, n) => `${n + 1}. ${x}`)];
    }

/**
 * O que ele diz quando não sabe (pedido do Instinct, 18/11).
 *
 * Não inventar é metade; a outra metade é **não deixar a pessoa parada**. Por
 * isso tem encaminhamento. E o texto fica aqui, não na tela, pelo mesmo
 * motivo dos assuntos do Pippo morarem no banco: resposta do mascote é voz da
 * casa, não enfeite de componente.
 */
export const NAO_SEI_AINDA = [
  "Essa eu não sei responder ainda, e não vou inventar.",
  "Me manda sua dúvida pela Ajuda que a equipe da nommi te responde.",
];
