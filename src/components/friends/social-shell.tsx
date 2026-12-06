import { useState, useEffect, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Icon } from "./art";
import { Sheet, LoadingState, Brand } from "./surfaces";
import { useDemoSession } from "./session";
import { Welcome } from "./entry";
import { isRealHost } from "@/lib/nommi-access";
import rioPhoto from "@/assets/welcome-rio.jpg";
import { useNaoLidas } from "@/lib/direct-messages";
import { useAvisosNaoLidos } from "@/lib/avisos";
import { Tour } from "./tour";
import { PippoAjudante } from "./pippo";
import { VersaoNova } from "./versao-nova";
import { esquecerTour, tourJaVisto } from "@/lib/tour";
import { registrarAcesso } from "@/lib/numeros";
import { registrarServiceWorker } from "@/lib/push";
import { useAceite } from "@/lib/aceite";
import { AvisoDeAceite } from "./aceite";
import { BoasVindas } from "./boas-vindas";
import { supabase } from "@/integrations/supabase/client";
import { enviarFotoDePerfil } from "@/lib/foto-perfil";
import { saveCloudProfile } from "@/lib/real-profiles";
import { FotoInstantanea } from "./foto-instantanea";
/** Cadastros a partir desta data precisam de foto. Ajustar no dia do deploy. */
const CORTE_FOTO_OBRIGATORIA = "2026-11-08T00:00:00-03:00";

type InfoFoto = { temFoto: boolean; contaNova: boolean };

function useFotoDoPerfil(userId: string | null, giro: unknown = null) {
  const [info, setInfo] = useState<InfoFoto | null>(null);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void (async () => {
      const { data } = await supabase.from("profiles").select("avatar_url, created_at").eq("id", userId).maybeSingle();
      if (!alive || !data) return;
      const r = data as { avatar_url: string | null; created_at: string };
      setInfo({
        temFoto: !!r.avatar_url,
        contaNova: r.created_at >= CORTE_FOTO_OBRIGATORIA,
      });
    })();
    return () => {
      alive = false;
    };
    // "giro" recarrega a info quando a boas-vindas fecha: quem enviou a foto
    // nela não pode cair no portão de foto logo em seguida.
  }, [userId, giro]);
  return info;
}

/** Tela cheia para a conta nova: só sai com a foto enviada. */
function GateFoto({ me }: { me: string }) {
  const [pronta, setPronta] = useState(false);
  const [erro, setErro] = useState("");
  if (pronta) return null;
  return (
    <div className="foto-gate" role="dialog" aria-modal="true" aria-label="Foto de perfil obrigatória">
      <div className="foto-gate-caixa">
        <h1>Só falta a sua foto</h1>
        <p className="intro">
          Na nommi, quem procura amizade precisa ver quem você é. Por isso a foto de perfil é obrigatória — e a sua
          aparece só para quem está aqui pelo mesmo motivo.
        </p>
        <FotoInstantanea
          rotulo="Enviar minha foto"
          onPronta={async (jpeg) => {
            setErro("");
            const caminho = await enviarFotoDePerfil(me, jpeg);
            const ok = await saveCloudProfile(me, { avatar_url: caminho ?? jpeg });
            if (ok) setPronta(true);
            else setErro("Não deu para salvar agora. Tenta de novo?");
          }}
        />
        {erro && <p className="small-note">{erro}</p>}
      </div>
    </div>
  );
}

/** Lembrete para quem já usava a nommi antes da regra: dispensável, mas volta
 *  depois de uns dias (pedido da Ju, 17/11: quem entrou sem foto deve ser
 *  lembrada de colocar foto e completar o perfil, sem bloquear o uso). */
const DIAS_DO_LEMBRETE_FOTO = 3;
function LembreteFoto({ me }: { me: string }) {
  const chave = `nommi-lembrete-foto-${me}`;
  const [dispensadoAte, setDispensadoAte] = useState<number>(() => {
    if (typeof localStorage === "undefined") return 0;
    const bruto = localStorage.getItem(chave);
    if (!bruto) return 0;
    // Formato antigo guardava "1" para sempre: trata como dispensado ontem,
    // para o lembrete voltar no ritmo novo.
    if (bruto === "1") return Date.now() - 24 * 60 * 60 * 1000;
    return Number(bruto) || 0;
  });
  if (dispensadoAte > Date.now()) return null;
  return (
    <div className="foto-lembrete" role="status">
      <p>
        <Icon name="image" />
        Coloque uma foto sua e complete seu perfil: perfil com foto recebe muito mais conversa.
      </p>
      <div className="foto-lembrete-acoes">
        <Button asChild size="sm">
          <Link to="/perfil">Completar perfil</Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            const ate = Date.now() + DIAS_DO_LEMBRETE_FOTO * 24 * 60 * 60 * 1000;
            localStorage.setItem(chave, String(ate));
            setDispensadoAte(ate);
          }}
        >
          Agora não
        </Button>
      </div>
    </div>
  );
}

import { usePrecisaApresentar } from "@/lib/usar-apresentacao";
import { recadoDaChegada, useConviteNaChegada, useGuardarConviteDaUrl } from "@/lib/convite-que-chega";
import { useFriends } from "./store";

/** Cada item da navegação vira um alvo do tour. */
const alvoDoItem = (to: string) =>
  ({ "/": "inicio", "/descobrir": "descobrir", "/grupos": "tribos", "/perfil": "meu-nommi" })[to] ?? undefined;
const entryPaths = ["/conta", "/cadastro", "/login", "/login-parceiro", "/recuperar-senha"];
const legalPaths = ["/termos", "/privacidade", "/ajuda"];
/**
 * A página pública de uma tribo. Abre para quem não tem conta: é o link que a
 * dona da tribo divulga nas redes, e link que só abre para quem já está dentro
 * não divulga nada.
 */
const paginaDeTribo = (pathname: string) => pathname.startsWith("/tribo/");
export function SocialShell({ children }: { children: ReactNode }) {
  const { session, ready, signOut, cloudUser, demoMode } = useDemoSession();
  const { state, notify } = useFriends();
  // O código do convite é guardado antes de qualquer login: o Google e a Apple
  // devolvem a pessoa num endereço limpo, e o que fica só na barra de endereço
  // se perde justamente no caminho mais usado.
  useGuardarConviteDaUrl();
  const naoLidas = useNaoLidas(cloudUser && !demoMode ? cloudUser.id : null);
  const avisosNovos = useAvisosNaoLidos(cloudUser && !demoMode ? cloudUser.id : null);
  const { pathname, searchStr } = useLocation();
  const navigate = useNavigate();
  const [create, setCreate] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [tourAberto, setTourAberto] = useState(false);
  const real = !!cloudUser && !demoMode;
  // Uma linha por pessoa por dia: é o que responde "quantas voltaram".
  useEffect(() => {
    if (real) void registrarAcesso();
  }, [real, cloudUser?.id]);
  // O service worker é o carteiro dos avisos push; sem ele nada chega.
  useEffect(() => {
    if (real) void registrarServiceWorker();
  }, [real]);
  // O convite é usado assim que a conta existe: é o que cria a amizade com quem
  // convidou e leva a pessoa para dentro da tribo do link. Antes disso, o link
  // de convite carregava o código e ninguém o lia.
  useConviteNaChegada(real, cloudUser?.id ?? null, state.nickname, (r) => {
    const recado = recadoDaChegada(r);
    if (recado) notify(recado);
    // O link promete cair dentro da tribo: depois de usar o convite, é para
    // lá que a pessoa vai, e não para o início.
    if (r.tribo) void navigate({ to: "/grupos/$id", params: { id: String(r.tribo) }, search: { boasvindas: true } });
  });
  // Ninguém usa a nommi sem ter lido o texto que está no ar. As telas de termos
  // e privacidade ficam livres, senão a pessoa não consegue ler o que vai aceitar.
  const aceite = useAceite(real, cloudUser && !demoMode ? cloudUser.id : null);
  // Logo depois do cadastro, a apresentação. Só uma vez, e só depois do aceite:
  // duas telas por cima da outra seria pior que nenhuma.
  const apresentar = usePrecisaApresentar(
    real && aceite.pronto && !aceite.pendente,
    cloudUser && !demoMode ? cloudUser.id : null,
  );
  // Foto de perfil: obrigatória para cadastros novos, lembrete para quem já
  // usava (direção da Ju, 07/11). Depois do aceite e da apresentação: um
  // passo por vez, nunca duas telas por cima da outra.
  const fotoInfo = useFotoDoPerfil(real ? (cloudUser?.id ?? null) : null, apresentar.precisa);
  const portasAbertas = aceite.pronto && !aceite.pendente && apresentar.pronto && !apresentar.precisa;
  const exigeFoto = portasAbertas && !!fotoInfo && !fotoInfo.temFoto && fotoInfo.contaNova;
  // O tour só começa na página inicial, onde estão as coisas que ele aponta.
  useEffect(() => {
    if (
      !real ||
      !aceite.pronto ||
      aceite.pendente ||
      !apresentar.pronto ||
      apresentar.precisa ||
      exigeFoto ||
      pathname !== "/" ||
      tourJaVisto(cloudUser?.id ?? null)
    )
      return;
    const t = setTimeout(() => setTourAberto(true), 900);
    return () => clearTimeout(t);
  }, [real, pathname, cloudUser?.id, aceite.pronto, aceite.pendente, apresentar.pronto, apresentar.precisa, exigeFoto]);
  useEffect(() => {
    setCreate(false);
    setDrawer(false);
  }, [pathname, searchStr]);
  if (!ready)
    return (
      <div className="friends-app">
        <div className="entry-layout">
          <Brand />
          <LoadingState />
        </div>
      </div>
    );
  if (entryPaths.includes(pathname) || (!session && (legalPaths.includes(pathname) || paginaDeTribo(pathname))))
    return (
      <div className="friends-app public-app com-cenario">
        <div className="cenario-fundo" aria-hidden="true" style={{ backgroundImage: `url(${rioPhoto})` }} />
        <div className="cenario-veu" aria-hidden="true" />
        <div className="cenario-brilhos" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="cenario-conteudo">{children}</div>
      </div>
    );
  if (!session)
    return pathname === "/" ? (
      <div className="friends-app">
        <Welcome />
      </div>
    ) : (
      <Navigate to="/conta" replace />
    );
  if (cloudUser && !cloudUser.profileComplete && !legalPaths.includes(pathname) && pathname !== "/admin")
    return <Navigate to="/conta" replace />;
  if (["/parceiro", "/carteira"].includes(pathname) && !isRealHost(cloudUser, demoMode))
    return (
      <div className="friends-app">
        <div className="entry-layout">
          <Brand />
          <h1>Um espaço para Anfitriões.</h1>
          <p className="intro">Esta área é exclusiva de contas reais de quem recebe as tribos.</p>
          <Button asChild className="wide">
            <Link to="/">
              Voltar ao meu Nommi
              <Icon name="arrow" />
            </Link>
          </Button>
        </div>
      </div>
    );
  const lembraFoto = portasAbertas && !!fotoInfo && !fotoInfo.temFoto && !fotoInfo.contaNova && pathname === "/";

  const items = [
    { to: "/" as const, label: "Início", icon: "home" },
    { to: "/descobrir" as const, label: "Descobrir", icon: "spark" },
    { to: "/grupos" as const, label: "Tribos", icon: "teia" },
    { to: "/perfil" as const, label: "Meu nommi", icon: "users" },
  ];
  return (
    <div className="friends-app social-app drawer-app nommi-refresh">
      {aceite.pronto && aceite.pendente && !legalPaths.includes(pathname) && (
        <AvisoDeAceite onAceitar={aceite.aceitar} />
      )}
      {apresentar.precisa && cloudUser && pathname === "/" && (
        <BoasVindas me={cloudUser.id} aoFechar={apresentar.encerrar} />
      )}
      {exigeFoto && cloudUser && !legalPaths.includes(pathname) && pathname !== "/admin" && (
        <GateFoto me={cloudUser.id} />
      )}
      {lembraFoto && cloudUser && <LembreteFoto me={cloudUser.id} />}
      <header className="app-header">
        <Link to="/" aria-label="Nommi, início">
          <Brand />
        </Link>
        <div className="top-actions">
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={"Avisos" + (avisosNovos > 0 ? ", " + avisosNovos + " por ler" : "")}
          >
            <Link to="/notificacoes" data-tour="avisos">
              <span className="nav-icon">
                <Icon name="bell" />
                {avisosNovos > 0 && (
                  <span className="nav-dot" aria-hidden="true">
                    {avisosNovos > 9 ? "9+" : avisosNovos}
                  </span>
                )}
              </span>
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            aria-label={"Conversas" + (naoLidas > 0 ? ", " + naoLidas + " por ler" : "")}
          >
            <Link to="/conversas" data-tour="conversas">
              <span className="nav-icon">
                <Icon name="chat" />
                {naoLidas > 0 && (
                  <span className="nav-dot" aria-hidden="true">
                    {naoLidas > 9 ? "9+" : naoLidas}
                  </span>
                )}
              </span>
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Abrir menu"
            aria-expanded={drawer}
            onClick={() => setDrawer(true)}
          >
            <Icon name="menu" />
          </Button>
        </div>
      </header>
      <main className="screen">
        <div key={pathname} className="screen-transition">
          {children}
        </div>
        <footer className="safety-note">
          {demoMode && (
            <>
              Apresentação com perfis fictícios.
              <br />
            </>
          )}
          Maiores de 18 anos · O Nommi não substitui apoio psicológico. CVV 188.
          <div>
            <Link to="/ajuda">Ajuda</Link>
            <span>·</span>
            <Link to="/termos">Termos</Link>
            <span>·</span>
            <Link to="/privacidade">Privacidade</Link>
          </div>
        </footer>
      </main>
      <nav className="bottom-nav nommi-bottom" aria-label="Navegação principal">
        {items.slice(0, 2).map((n) => (
          <Button key={n.to} asChild variant="ghost" data-tour={alvoDoItem(n.to)}>
            <Link to={n.to} activeOptions={{ exact: true }} activeProps={{ className: "selected" }}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
            </Link>
          </Button>
        ))}
        <Button
          variant="default"
          size="icon"
          className="bottom-create"
          data-tour="criar"
          aria-label="Criar"
          aria-expanded={create}
          onClick={() => setCreate(true)}
        >
          <Icon name="plus" />
        </Button>
        {items.slice(2).map((n) => (
          <Button key={n.to} asChild variant="ghost" data-tour={alvoDoItem(n.to)}>
            <Link to={n.to} search={{}} activeOptions={{ exact: true }} activeProps={{ className: "selected" }}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
            </Link>
          </Button>
        ))}
      </nav>
      <VersaoNova />
      {real &&
        !tourAberto &&
        !apresentar.precisa &&
        aceite.pronto &&
        !aceite.pendente &&
        !pathname.startsWith("/conversas/") && (
          <PippoAjudante
            me={cloudUser!.id}
            nome={(state.nickname || "").split(" ")[0] ?? ""}
            aoRefazerTour={() => {
              esquecerTour(cloudUser!.id);
              setTourAberto(true);
            }}
          />
        )}
      {tourAberto && cloudUser && aceite.pronto && !aceite.pendente && apresentar.pronto && !apresentar.precisa && (
        <Tour me={cloudUser.id} onFim={() => setTourAberto(false)} />
      )}
      {drawer && (
        <Sheet title="Seu nommi" side="right" onClose={() => setDrawer(false)}>
          <nav aria-label="Menu secundário" className="drawer-navigation">
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/configuracoes" search={{ section: "perfil" }}>
                <Icon name="settings" />
                Configurações
              </Link>
            </Button>
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/radar">
                <Icon name="pin" />
                Radar nommi
              </Link>
            </Button>
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/convites">
                <Icon name="spark" />
                Rolês abertos
              </Link>
            </Button>
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/amigos">
                <Icon name="users" />
                Meus amigos
              </Link>
            </Button>
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/clube">
                <Icon name="gift" />
                Clube
              </Link>
            </Button>
            {real && (
              <Button
                variant="ghost"
                className="drawer-link"
                onClick={() => {
                  esquecerTour(cloudUser!.id);
                  setDrawer(false);
                  setTourAberto(true);
                }}
              >
                <Icon name="spark" />
                Fazer o tour do app
              </Button>
            )}
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/ajuda">
                <Icon name="help" />
                Ajuda
              </Link>
            </Button>
            <Button asChild variant="ghost" className="drawer-link">
              <Link to="/termos">
                <Icon name="document" />
                Termos
              </Link>
            </Button>
          </nav>
        </Sheet>
      )}
      {create && (
        <Sheet title="Qual é o plano?" onClose={() => setCreate(false)}>
          {[
            { to: "/convites" as const, label: "Criar rolê aberto", icon: "plus" },
            { to: "/convidar" as const, label: "Chamar minha tribo", icon: "teia" },
            { to: "/postar-momento" as const, label: "Contar como foi", icon: "image" },
          ].map((a) => (
            <Button asChild variant="ghost" className="sheet-option" key={a.to}>
              <Link to={a.to} search={a.to === "/convites" ? { criar: true } : {}}>
                <Icon name={a.icon} />
                <span>{a.label}</span>
                <Icon name="arrow" />
              </Link>
            </Button>
          ))}
        </Sheet>
      )}
    </div>
  );
}
export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const { signOut } = useDemoSession();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="profile-menu-button"
        aria-label="Menu do perfil"
        onClick={() => setOpen(true)}
      >
        <Icon name="more" />
      </Button>
      {open && (
        <Sheet title="Meu nommi" onClose={() => setOpen(false)}>
          <Button asChild variant="ghost" className="sheet-option">
            <Link to="/configuracoes" search={{ section: "perfil" }}>
              <Icon name="settings" />
              Editar meu nommi
            </Link>
          </Button>
          <Button asChild variant="ghost" className="sheet-option">
            <Link to="/configuracoes" search={{ section: "seguranca" }}>
              <Icon name="lock" />
              Privacidade e segurança
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="sheet-option danger-text"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            <Icon name="logout" />
            Sair
          </Button>
        </Sheet>
      )}
    </>
  );
}
