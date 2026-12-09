import { DataNascimento, nascimentoCompleto } from "./data-nascimento";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { emailSchema, passwordSchema } from "@/lib/nomi-validation";
import { essentialDetails } from "@/lib/nommi-access";
import { RECADO_DO_NAVEGADOR } from "@/lib/navegador";
import {
  figurinhaDe,
  figurinhasDoGrupo,
  gruposDeFigurinhas,
  mesmoInteresse,
} from "@/lib/figurinhas";
import { Icon } from "./art";
import { Brand } from "./surfaces";
import { PippoRosto } from "./pippo";
import { passwordChecks, signupErrorMessage } from "./account";
import "./cadastro.css";

/**
 * Cadastro em telas cheias, uma pergunta por tela (decisão da Ju, 07/11, com
 * a correção dela na mesma noite: nada de bloco de entrada em cima das
 * perguntas). A primeira tela é a entrada — marca, Google/Apple, anfitrião e
 * o e-mail. Cada passo seguinte é uma tela limpa: só a barra de progresso,
 * voltar e a pergunta.
 *
 * Ordem: entrada (e-mail) → senha → celular → interesses (escolha 5) →
 * religião → política → dicas → apelido + nascimento. A conta nasce no último
 * passo; o que não dá para guardar antes disso (celular, interesses,
 * religião, política, dicas) vira rascunho em localStorage e é gravado no
 * primeiro acesso, pelas Boas-vindas.
 *
 * Religião e política são dado sensível: "Prefiro não dizer" grava '' (nada
 * fica salvo) e as chaves de exibição nascem desligadas no banco (migração
 * numerada pelo Claude).
 */

export const RASCUNHO_CADASTRO_KEY = "nommi-cadastro-rascunho";

export type Dica = { categoria: "diversao" | "papo_real"; pergunta: string; resposta: string };

export type RascunhoCadastro = {
  celular: string;
  interesses: string[];
  religiao: string;
  politica: string;
  dicas: Dica[];
};

/** Entrada + 7 passos. A barra só aparece depois da entrada. */
const TOTAL_TELAS = 8;

/** Interesses: sugerimos 5 e dá para marcar até 10 (pedido da Ju, 09/12). */
const MIN_INTERESSES = 5;
const MAX_INTERESSES = 10;

/**
 * Rascunho dos passos na sessão (Ju, 09/12: as frases de "O que te faz ser
 * você" se perdiam ao voltar de etapa). A senha NUNCA entra aqui: fica só
 * na memória da tela. Some quando a aba fecha ou quando a conta é criada.
 */
const RASCUNHO_PASSOS_KEY = "nommi-cadastro-passos";

type RascunhoPassos = {
  email: string;
  celular: string;
  interesses: string[];
  religiao: string;
  politica: string;
  dicas: (Dica | null)[];
  apelido: string;
  nascimento: string;
};

function lerRascunhoPassos(): RascunhoPassos | null {
  try {
    const bruto = sessionStorage.getItem(RASCUNHO_PASSOS_KEY);
    if (!bruto) return null;
    const r = JSON.parse(bruto) as RascunhoPassos;
    return r && typeof r === "object" ? r : null;
  } catch {
    return null;
  }
}

const OPCOES_RELIGIAO: { valor: string; rotulo: string }[] = [
  { valor: "catolica", rotulo: "Católica" },
  { valor: "protestante", rotulo: "Protestante" },
  { valor: "espirita", rotulo: "Espírita" },
  { valor: "matriz_africana", rotulo: "Religiões de matriz africana" },
  { valor: "agnosticismo", rotulo: "Agnosticismo" },
  { valor: "ateismo", rotulo: "Ateísmo" },
  { valor: "budismo", rotulo: "Budismo" },
  { valor: "cristianismo", rotulo: "Cristianismo" },
  { valor: "hinduismo", rotulo: "Hinduísmo" },
  { valor: "jainismo", rotulo: "Jainismo" },
  { valor: "judaismo", rotulo: "Judaísmo" },
  { valor: "mormon", rotulo: "Mórmon" },
  { valor: "santos_ultimos_dias", rotulo: "Santos dos Últimos Dias" },
  { valor: "isla", rotulo: "Islã" },
  { valor: "zoroastrismo", rotulo: "Zoroastrismo" },
  { valor: "siquismo", rotulo: "Siquismo" },
  { valor: "espiritualidade", rotulo: "Espiritualidade" },
  { valor: "outra", rotulo: "Outra" },
];

const OPCOES_POLITICA: { valor: string; rotulo: string }[] = [
  { valor: "sem_preferencia", rotulo: "Não gosto de política" },
  { valor: "centro", rotulo: "Centro" },
  { valor: "esquerda", rotulo: "Esquerda" },
  { valor: "direita", rotulo: "Direita" },
  { valor: "socialista", rotulo: "Socialista" },
];

const DICAS_DIVERSAO = [
  "Meu talento inútil é...",
  "A série que eu já vi mil vezes é...",
  "Eu rio sozinha lembrando de...",
  "Meu rolê dos sonhos de graça é...",
  "A música que me faz cantar no trânsito é...",
  "Eu ganho de todo mundo em...",
  "Meu lanche de estrada favorito é...",
  "A coisa mais aleatória que eu sei fazer é...",
];

const DICAS_PAPO_REAL = [
  "Eu me sinto em casa quando...",
  "Uma amizade boa, para mim, é...",
  "O que mais me fez crescer foi...",
  "Eu fico horas falando sobre...",
  "Um dia perfeito para mim tem...",
  "Eu ando aprendendo a...",
  "O que eu mais valorizo numa pessoa é...",
  "Meu jeito de recarregar as energias é...",
];

/** Só dígitos e o +55, no formato que o CHECK do banco aceita. */
function celularParaSalvar(digitos: string): string {
  const d = digitos.replace(/\D/g, "");
  return d ? "+55" + d : "";
}

function mascaraCelular(digitos: string): string {
  const d = digitos.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return "(" + d.slice(0, 2) + ") " + d.slice(2);
  return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
}

export function Cadastro({
  aoCriar,
  onSocial,
  onAnfitriao,
  onEntrar,
  dentroDeApp,
  convitePendente,
  busySocial,
}: {
  aoCriar: (email: string) => void;
  onSocial: (provider: "google" | "apple") => void;
  onAnfitriao: () => void;
  onEntrar: () => void;
  dentroDeApp: boolean;
  convitePendente: boolean;
  busySocial: boolean;
}) {
  const [rascunhoAnterior] = useState(() => lerRascunhoPassos());
  const [passo, setPasso] = useState(0);
  const [email, setEmail] = useState(rascunhoAnterior?.email ?? "");
  const [senha, setSenha] = useState("");
  const [termos, setTermos] = useState(false);
  const [celular, setCelular] = useState(rascunhoAnterior?.celular ?? "");
  const [interesses, setInteresses] = useState<string[]>(rascunhoAnterior?.interesses ?? []);
  const [religiao, setReligiao] = useState(rascunhoAnterior?.religiao ?? "");
  const [politica, setPolitica] = useState(rascunhoAnterior?.politica ?? "");
  const [dicas, setDicas] = useState<(Dica | null)[]>(
    rascunhoAnterior?.dicas?.length === 3 ? rascunhoAnterior.dicas : [null, null, null],
  );
  const [apelido, setApelido] = useState(rascunhoAnterior?.apelido ?? "");
  const [nascimento, setNascimento] = useState(rascunhoAnterior?.nascimento ?? "");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);
  const avancoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Guarda o rascunho dos passos a cada mudança (sem a senha, de propósito).
  useEffect(() => {
    try {
      const r: RascunhoPassos = {
        email,
        celular,
        interesses,
        religiao,
        politica,
        dicas,
        apelido,
        nascimento,
      };
      sessionStorage.setItem(RASCUNHO_PASSOS_KEY, JSON.stringify(r));
    } catch {
      // Sem sessionStorage o rascunho se perde, mas o cadastro segue.
    }
  }, [email, celular, interesses, religiao, politica, dicas, apelido, nascimento]);

  function avancar(agora = false) {
    setErro("");
    if (agora) {
      setPasso((p) => Math.min(p + 1, TOTAL_TELAS - 1));
      return;
    }
    // O avanço automático espera um instante para a pessoa ver o que marcou.
    if (avancoTimer.current) clearTimeout(avancoTimer.current);
    avancoTimer.current = setTimeout(
      () => setPasso((p) => Math.min(p + 1, TOTAL_TELAS - 1)),
      450,
    );
  }

  function voltar() {
    setErro("");
    setPasso((p) => Math.max(p - 1, 0));
  }

  function alternarInteresse(nome: string) {
    // Sem avanço automático: a pessoa revisa a seleção e toca na seta redonda,
    // como no happn (referência da Ju, 06/12).
    setInteresses((v) => {
      if (v.some((e) => mesmoInteresse(e, nome))) return v.filter((e) => !mesmoInteresse(e, nome));
      if (v.length >= MAX_INTERESSES) return v;
      return [...v, nome];
    });
  }

  async function criarConta() {
    setErro("");
    const em = emailSchema.safeParse(email);
    if (!em.success) {
      setErro(em.error.issues[0]?.message ?? "Confira o e-mail.");
      setPasso(0);
      return;
    }
    // Senha recusada volta para a tela da senha, onde a pessoa corrige
    // (Ju, 09/12: o erro aparecia só na tela final, longe do campo).
    const pw = passwordSchema.safeParse(senha);
    if (!pw.success) {
      setErro(pw.error.issues[0]?.message ?? "Confira a senha.");
      setPasso(1);
      return;
    }
    const details = essentialDetails({ nickname: apelido, birthday: nascimento });
    if (!details.data) {
      setErro(details.error ?? "Confira seus dados.");
      return;
    }
    if (!termos) {
      setErro("Aceite os Termos e a Privacidade para continuar.");
      return;
    }
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.signUp({
        email: em.data,
        password: senha,
        options: {
          emailRedirectTo: window.location.origin + "/conta",
          data: { ...details.data, is_business: false, nommi_profile_pending: true },
        },
      });
      if (err) {
        setErro(signupErrorMessage(err));
        // Erro de senha (ex.: "muito comum") só chega aqui, na criação: leva
        // a pessoa de volta ao passo da senha com o erro à vista. O mesmo
        // para e-mail já cadastrado, que volta para a entrada.
        const m = (err.message || "").toLowerCase();
        if (
          err.code === "weak_password" ||
          m.includes("weak") ||
          m.includes("pwned") ||
          m.includes("password")
        )
          setPasso(1);
        else if (m.includes("registered") || err.code === "user_already_exists" || m.includes("email"))
          setPasso(0);
        return;
      }
      const rascunho: RascunhoCadastro = {
        celular: celularParaSalvar(celular),
        interesses,
        religiao,
        politica,
        dicas: dicas.filter((d): d is Dica => !!d && !!d.resposta.trim()),
      };
      try {
        localStorage.setItem(RASCUNHO_CADASTRO_KEY, JSON.stringify(rascunho));
      } catch {
        // Sem localStorage o rascunho se perde, mas a conta está criada.
      }
      try {
        sessionStorage.removeItem(RASCUNHO_PASSOS_KEY);
      } catch {
        // Limpeza best-effort.
      }
      setSenha("");
      aoCriar(em.data);
    } catch {
      setErro("A conexão deu uma pausa. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  // A entrada é a única tela com marca, Google/Apple e a escolha de anfitrião.
  if (passo === 0)
    return (
      <div className="cd">
        <Brand />
        <div className="account-heading">
          <Icon name="teia" />
          <h1>Qual é o seu nommi?</h1>
          <p className="intro">Crie sua conta. Depois, seu perfil e quem combina com você.</p>
        </div>
        {convitePendente && (
          <div className="pippo-recepcao">
            <PippoRosto altura={64} />
            <p>
              Oi, eu sou o Pippo! Você veio por um convite. Faz seu cadastro aqui embaixo,
              rapidinho. Ele é seu passaporte: quando terminar, você já cai dentro da tribo. E
              ainda pode explorar todas as outras.
            </p>
          </div>
        )}
        <div className="chips" role="radiogroup" aria-label="Tipo de conta">
          <Button
            type="button"
            variant="outline"
            role="radio"
            aria-checked="true"
            className="chip selected"
          >
            Sou nommi
          </Button>
          <Button
            type="button"
            variant="outline"
            role="radio"
            aria-checked="false"
            className="chip"
            onClick={onAnfitriao}
          >
            Sou anfitrião
          </Button>
        </div>
        {dentroDeApp ? (
          <div className="aviso-janelinha">
            <Icon name="lock" />
            <p>{RECADO_DO_NAVEGADOR}</p>
          </div>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              className="wide"
              disabled={busySocial}
              onClick={() => onSocial("google")}
            >
              Continuar com Google
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="wide"
              disabled={busySocial}
              onClick={() => onSocial("apple")}
            >
              Continuar com Apple
            </Button>
          </>
        )}
        <p className="small-note account-or">ou crie com e-mail</p>
        <label className="cd-campo">
          E-mail
          <input
            className="input"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErro("");
            }}
          />
        </label>
        {erro && (
          <p role="alert" className="form-error">
            {erro}
          </p>
        )}
        <Button
          className="wide"
          disabled={!email.trim()}
          onClick={() => {
            const em = emailSchema.safeParse(email);
            if (!em.success) {
              setErro(em.error.issues[0]?.message ?? "Confira o e-mail.");
              return;
            }
            avancar(true);
          }}
        >
          Continuar
          <Icon name="arrow" />
        </Button>
        <Button type="button" variant="ghost" className="wide" onClick={onEntrar}>
          Já tenho conta
        </Button>
      </div>
    );

  // Passos que podem ser passados (botão "Passar" no topo, estilo happn).
  const podePassar = passo >= 2 && passo <= 6;

  return (
    <div className="cd cd-cheia">
      <div className="cd-topo">
        <button type="button" className="cd-voltar" onClick={voltar} aria-label="Voltar um passo">
          ←
        </button>
        <div
          className="cd-segmentos"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_TELAS}
          aria-valuenow={passo + 1}
          aria-label={`Passo ${passo + 1} de ${TOTAL_TELAS}`}
        >
          {Array.from({ length: TOTAL_TELAS }, (_, i) => (
            <span key={i} className={i <= passo ? "feito" : ""} />
          ))}
        </div>
        {podePassar ? (
          <button type="button" className="cd-passar" onClick={() => avancar(true)}>
            Passar
          </button>
        ) : (
          <span className="cd-passar-espaco" aria-hidden="true" />
        )}
      </div>

      {passo === 1 && (
        <PassoSenha
          senha={senha}
          onSenha={setSenha}
          termos={termos}
          onTermos={setTermos}
          erro={erro}
          avancar={() => {
            const pw = passwordSchema.safeParse(senha);
            if (!pw.success) {
              setErro(pw.error.issues[0]?.message ?? "Confira a senha.");
              return;
            }
            if (!termos) {
              setErro("Aceite os Termos e a Privacidade para continuar.");
              return;
            }
            avancar(true);
          }}
        />
      )}
      {passo === 2 && <PassoCelular valor={celular} onChange={setCelular} avancar={() => avancar(true)} />}
      {passo === 3 && (
        <PassoInteresses
          escolhidos={interesses}
          alternar={alternarInteresse}
          avancar={() => avancar(true)}
        />
      )}
      {passo === 4 && (
        <PassoSensivel
          titulo="O que é importante para você?"
          pergunta="Sua religião"
          porQue="Religião pesa na afinidade de muita gente. Você só aparece assim se quiser: a chave de exibição nasce desligada e ninguém filtra por isso."
          opcoes={OPCOES_RELIGIAO}
          valor={religiao}
          escolher={(v) => {
            setReligiao(v);
            avancar();
          }}
        />
      )}
      {passo === 5 && (
        <PassoSensivel
          titulo="O que é importante para você?"
          pergunta="Sua visão política"
          porQue="Política também define afinidade de amizade. Como na religião: opcional, chave desligada de fábrica, sem filtro público."
          opcoes={OPCOES_POLITICA}
          valor={politica}
          escolher={(v) => {
            setPolitica(v);
            avancar();
          }}
        />
      )}
      {passo === 6 && (
        <PassoDicas dicas={dicas} onChange={setDicas} avancar={() => avancar(true)} />
      )}
      {passo === 7 && (
        <PassoFinal
          apelido={apelido}
          onApelido={setApelido}
          nascimento={nascimento}
          onNascimento={setNascimento}
          erro={erro}
          busy={busy}
          criar={() => void criarConta()}
        />
      )}
    </div>
  );
}

function PassoSenha({
  senha,
  onSenha,
  termos,
  onTermos,
  erro,
  avancar,
}: {
  senha: string;
  onSenha: (v: string) => void;
  termos: boolean;
  onTermos: (v: boolean) => void;
  erro: string;
  avancar: () => void;
}) {
  const checks = useMemo(() => passwordChecks(senha), [senha]);
  const [mostrar, setMostrar] = useState(false);
  return (
    <section className="cd-tela" aria-labelledby="cd-t1">
      <h2 id="cd-t1">Crie uma senha.</h2>
      <p className="cd-sub">Prefira uma senha que você não usa em outro lugar.</p>
      <div className="cd-senha-campo">
        <input
          className="input"
          type={mostrar ? "text" : "password"}
          autoComplete="new-password"
          value={senha}
          onChange={(e) => onSenha(e.target.value)}
        />
        <button
          type="button"
          className="cd-olho"
          onClick={() => setMostrar((v) => !v)}
          aria-label={mostrar ? "Ocultar a senha" : "Mostrar a senha"}
          aria-pressed={mostrar}
        >
          <Icon name={mostrar ? "eye-off" : "eye"} />
        </button>
      </div>
      <ul className="cd-senha-dicas">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? "ok" : ""}>
            {c.label}
          </li>
        ))}
      </ul>
      <label className="checkbox-line">
        <input type="checkbox" checked={termos} onChange={(e) => onTermos(e.target.checked)} />
        <span>
          Aceito os <Link to="/termos">Termos</Link> e a <Link to="/privacidade">Privacidade</Link>.
        </span>
      </label>
      {erro && (
        <p role="alert" className="form-error">
          {erro}
        </p>
      )}
      <div className="cd-acoes cd-acoes-redondo">
        <BotaoRedondo disabled={!senha} onClick={avancar} />
      </div>
    </section>
  );
}

/** Botão redondo de avançar, assinatura do cadastro estilo happn. */
function BotaoRedondo({
  onClick,
  disabled,
  rotulo = "Continuar",
}: {
  onClick: () => void;
  disabled?: boolean;
  rotulo?: string;
}) {
  return (
    <button type="button" className="cd-redondo" onClick={onClick} disabled={disabled} aria-label={rotulo}>
      <Icon name="arrow" />
    </button>
  );
}

function PassoCelular({
  valor,
  onChange,
  avancar,
}: {
  valor: string;
  onChange: (v: string) => void;
  avancar: () => void;
}) {
  const digitos = valor.replace(/\D/g, "");
  const valido = digitos.length >= 10;
  return (
    <section className="cd-tela" aria-labelledby="cd-t2">
      <h2 id="cd-t2">Qual é o seu celular?</h2>
      <p className="cd-sub">
        A gente nunca divulga o seu número. Ele não aparece no seu perfil e serve só para a sua
        conta.
      </p>
      <div className="cd-celular">
        <span className="cd-ddi">+55</span>
        <input
          className="input"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="(21) 99999-9999"
          value={mascaraCelular(valor)}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <div className="cd-acoes cd-acoes-redondo">
        <BotaoRedondo disabled={!valido} onClick={avancar} />
      </div>
    </section>
  );
}

const visiveisPorGrupo = 6;

function PassoInteresses({
  escolhidos,
  alternar,
  avancar,
}: {
  escolhidos: string[];
  alternar: (nome: string) => void;
  avancar: () => void;
}) {
  const cheio = escolhidos.length >= MAX_INTERESSES;
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  return (
    <section className="cd-tela" aria-labelledby="cd-t3">
      <h2 id="cd-t3">O que te deixa empolgada?</h2>
      <p className="cd-sub">Adicione interesses e mostre sua personalidade. É assim que a nommi encontra pessoas que combinam com você. Escolha de 5 a 10.</p>
      <p className="cd-contador" aria-live="polite">
        Minha seleção {escolhidos.length}/{MAX_INTERESSES}
      </p>
      <div className="cd-selecao">
        {escolhidos.map((nome) => (
          <button
            type="button"
            key={nome}
            className="cd-chip marcada"
            aria-pressed="true"
            onClick={() => alternar(nome)}
          >
            <b aria-hidden="true">{figurinhaDe(nome)}</b>
            {nome}
          </button>
        ))}
        {Array.from({ length: Math.max(0, MIN_INTERESSES - escolhidos.length) }, (_, i) => (
          <span key={i} className="cd-chip cd-vazia" aria-hidden="true" />
        ))}
      </div>
      <div className="cd-grade-rolar">
        {gruposDeFigurinhas().map((g) => {
          const todas = figurinhasDoGrupo(g);
          const aberto = !!abertos[g];
          const visiveis = aberto ? todas : todas.slice(0, visiveisPorGrupo);
          return (
            <div className="cd-grupo" key={g}>
              <h3>{g}</h3>
              <div className="cd-grade">
                {visiveis.map((f) => {
                  const marcado = escolhidos.some((e) => mesmoInteresse(e, f.nome));
                  return (
                    <button
                      type="button"
                      key={f.nome}
                      className={"cd-chip" + (marcado ? " marcada" : "")}
                      aria-pressed={marcado}
                      disabled={cheio && !marcado}
                      onClick={() => alternar(f.nome)}
                    >
                      <b aria-hidden="true">{figurinhaDe(f.nome)}</b>
                      {f.nome}
                    </button>
                  );
                })}
              </div>
              {todas.length > visiveisPorGrupo && (
                <button
                  type="button"
                  className="cd-vermais"
                  onClick={() => setAbertos((a) => ({ ...a, [g]: !aberto }))}
                >
                  {aberto ? "Ver menos" : "Ver mais"}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="cd-acoes cd-acoes-redondo">
        <BotaoRedondo disabled={escolhidos.length === 0} onClick={avancar} />
      </div>
    </section>
  );
}

function PassoSensivel({
  titulo,
  pergunta,
  porQue,
  opcoes,
  valor,
  escolher,
}: {
  titulo: string;
  pergunta: string;
  porQue: string;
  opcoes: { valor: string; rotulo: string }[];
  valor: string;
  escolher: (valor: string) => void;
}) {
  return (
    <section className="cd-tela" aria-labelledby={"cd-" + pergunta}>
      <h2 id={"cd-" + pergunta}>{titulo}</h2>
      <p className="cd-pergunta">{pergunta}</p>
      <p className="cd-porque">{porQue}</p>
      <div className="cd-lista" role="listbox" aria-label={pergunta}>
        {opcoes.map((o) => {
          const ativa = valor === o.valor;
          return (
            <button
              type="button"
              key={o.valor}
              className={"cd-opcao cd-cartao" + (ativa ? " ativa" : "")}
              role="option"
              aria-selected={ativa}
              onClick={() => escolher(o.valor)}
            >
              <span>{o.rotulo}</span>
              <span className="cd-marcador" aria-hidden="true">
                {ativa ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="cd-opcao cd-cartao cd-neutra" onClick={() => escolher("")}>
        <span>Prefiro não dizer</span>
        <span className="cd-marcador" aria-hidden="true" />
      </button>
    </section>
  );
}

const ROTULOS_SLOT = ["Primeira dica", "Segunda dica", "Terceira dica"];

function PassoDicas({
  dicas,
  onChange,
  avancar,
}: {
  dicas: (Dica | null)[];
  onChange: (d: (Dica | null)[]) => void;
  avancar: () => void;
}) {
  const [sheet, setSheet] = useState<number | null>(null);
  const [aba, setAba] = useState<"diversao" | "papo_real">("diversao");
  const [completando, setCompletando] = useState<string | null>(null);
  const [resposta, setResposta] = useState("");
  const preenchidas = dicas.filter(Boolean).length;

  function escolherPergunta(pergunta: string) {
    setCompletando(pergunta);
    setResposta("");
  }
  function salvarDica() {
    if (sheet === null || !completando || !resposta.trim()) return;
    const nova: Dica = { categoria: aba, pergunta: completando, resposta: resposta.trim() };
    onChange(dicas.map((d, i) => (i === sheet ? nova : d)));
    setCompletando(null);
    setSheet(null);
  }

  return (
    <section className="cd-tela" aria-labelledby="cd-t6">
      <h2 id="cd-t6">O que te faz ser você?</h2>
      <p className="cd-sub">Complete até 3 frases. Quanto mais dicas, mais conexões.</p>
      <div className="cd-slots">
        {ROTULOS_SLOT.map((rotulo, i) => {
          const d = dicas[i];
          return (
            <button
              type="button"
              key={rotulo}
              className={"cd-slot" + (d ? " preenchido" : "")}
              onClick={() => {
                setSheet(i);
                setAba("diversao");
                setCompletando(null);
              }}
            >
              {d ? (
                <>
                  <b>{d.pergunta}</b>
                  <span>{d.resposta}</span>
                </>
              ) : (
                <>
                  <b>{rotulo}</b>
                  <span>+ Adicionar</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="cd-acoes cd-acoes-redondo">
        {/* A seta fica sempre à vista: escondê-la quando não tem dica fez a
            Ju achar que o avanço sumia (09/12). Vazia, ela fica apagada e o
            Passar do topo cobre quem quer pular. */}
        <BotaoRedondo disabled={preenchidas === 0} onClick={avancar} />
      </div>

      {sheet !== null && (
        <div className="cd-sheet-fundo" role="presentation" onClick={() => setSheet(null)}>
          <div
            className="cd-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Escolha uma dica"
            onClick={(e) => e.stopPropagation()}
          >
            {completando ? (
              <>
                <h3>{completando}</h3>
                <input
                  className="input"
                  maxLength={120}
                  autoFocus
                  placeholder="Complete do seu jeito"
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                />
                <div className="cd-acoes">
                  <Button variant="ghost" onClick={() => setCompletando(null)}>
                    Voltar
                  </Button>
                  <Button disabled={!resposta.trim()} onClick={salvarDica}>
                    Salvar dica
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h3>Escolha uma dica</h3>
                <div className="cd-abas" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={aba === "diversao"}
                    className={aba === "diversao" ? "ativa" : ""}
                    onClick={() => setAba("diversao")}
                  >
                    Um pouco de diversão
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={aba === "papo_real"}
                    className={aba === "papo_real" ? "ativa" : ""}
                    onClick={() => setAba("papo_real")}
                  >
                    Papo real
                  </button>
                </div>
                <div className="cd-perguntas">
                  {(aba === "diversao" ? DICAS_DIVERSAO : DICAS_PAPO_REAL).map((p) => (
                    <button type="button" key={p} className="cd-opcao" onClick={() => escolherPergunta(p)}>
                      {p}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function PassoFinal({
  apelido,
  onApelido,
  nascimento,
  onNascimento,
  erro,
  busy,
  criar,
}: {
  apelido: string;
  onApelido: (v: string) => void;
  nascimento: string;
  onNascimento: (v: string) => void;
  erro: string;
  busy: boolean;
  criar: () => void;
}) {
  return (
    <section className="cd-tela" aria-labelledby="cd-t7">
      <h2 id="cd-t7">Como a gente te chama?</h2>
      <p className="cd-sub">Seu nommi é o apelido que aparece para as pessoas.</p>
      <label className="cd-campo">
        Seu nommi (apelido)
        <input
          className="input"
          maxLength={30}
          autoComplete="nickname"
          value={apelido}
          onChange={(e) => onApelido(e.target.value)}
        />
      </label>
      <label className="cd-campo">
        Data de nascimento
        <DataNascimento value={nascimento} onChange={onNascimento} idPrefix="cd-nasc" />
      </label>
      <p className="small-note">O Nommi é para quem tem 18 anos ou mais.</p>
      {erro && (
        <p role="alert" className="form-error">
          {erro}
        </p>
      )}
      <div className="cd-acoes">
        <span />
        <Button disabled={busy || !apelido.trim() || !nascimentoCompleto(nascimento)} onClick={criar}>
          {busy ? "Só um instante…" : "Criar conta"}
          <Icon name="arrow" />
        </Button>
      </div>
      {/* O último passo mantém o botão com texto: criar a conta é o momento de
          confirmação, e o rótulo tira qualquer dúvida (o restante do fluxo usa
          a seta redonda estilo happn). */}
    </section>
  );
}
