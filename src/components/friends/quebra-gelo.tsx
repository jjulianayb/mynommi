import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "./art";
import "./quebra-gelo.css";

const GENERICAS = [
  "Café, chá ou suco: qual te acompanha numa conversa boa?",
  "Qual foi a última coisa que te fez rir de verdade?",
  "Topa um rolê ou prefere conversar por aqui primeiro?",
  "Seu fim de semana perfeito tem o quê?",
  "Qual lugar da sua cidade você indica de olhos fechados?",
  "Série, filme ou livro: o que te prendeu por último?",
];

/**
 * Quebra-gelo da conversa a sós (pedido da Ju, 17/11): como Tinder e Bumble,
 * o match precisa de um gancho nativo para a primeira mensagem não depender
 * de coragem em branco. As sugestões usam os interesses em comum quando
 * existem; tocar numa enche a caixa de texto, pronta para editar e enviar.
 */
export function QuebraGelo({
  nome,
  emComum,
  onEscolher,
}: {
  nome: string;
  emComum: string[];
  onEscolher: (texto: string) => void;
}) {
  const [giro, setGiro] = useState(0);
  const ideias = useMemo(() => {
    const proprias = emComum.slice(0, 2).flatMap((i) => [
      `Vi que a gente combina em ${i}. Como começou essa paixão?`,
      `${i}: me conta um momento seu com isso que vale o replay?`,
    ]);
    const lista = proprias.length ? [...proprias, ...GENERICAS] : GENERICAS;
    // 3 por vez, girando no clique; a ordem muda com o giro, sem repetir.
    const vez = giro % Math.max(1, Math.ceil(lista.length / 3));
    return lista.slice(vez * 3, vez * 3 + 3);
  }, [emComum, giro]);

  return (
    <div className="quebra-gelo">
      <p className="quebra-gelo-titulo">
        <Icon name="spark" />
        Puxe assunto com {nome.split(" ")[0]}
      </p>
      <div className="quebra-gelo-chips">
        {ideias.map((t) => (
          <button key={t} type="button" className="quebra-gelo-chip" onClick={() => onEscolher(t)}>
            {t}
          </button>
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="quebra-gelo-outras"
        onClick={() => setGiro((g) => g + 1)}
      >
        <Icon name="clock" />
        Outras ideias
      </Button>
    </div>
  );
}
