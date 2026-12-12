import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Icon, SemFoto } from "./art";
import "./planos.css";

export type PessoaBorrada = { nome: string; avatar?: string | undefined };

/**
 * "Quem quer fazer amizade com você" no estilo do happn (pedido da Ju, 07/12):
 * as fotos de quem já curtiu ficam borradas e o botão leva para os planos.
 * Só o visual por enquanto — nada de cobrança, Stripe ou banco.
 */
export function QuemQuer({ count, pessoas }: { count: number; pessoas: PessoaBorrada[] }) {
  if (count <= 0) return null;
  const fotos = pessoas.slice(0, 3);
  return (
    <section className="quem-quer" aria-label="Quem quer fazer amizade com você">
      <div className="quem-quer-fotos" aria-hidden="true">
        {fotos.map((p, i) => (
          <span className="quem-quer-borrada" key={p.nome + i}>
            {p.avatar ? <img src={p.avatar} alt="" /> : <SemFoto nome={p.nome} size={64} />}
          </span>
        ))}
        <span className="quem-quer-cadeado">
          <Icon name="lock" />
        </span>
      </div>
      <h2>Quem quer fazer amizade com você</h2>
      <p>
        {count === 1
          ? "1 pessoa já disse que quer te conhecer."
          : `${count} pessoas já disseram que querem te conhecer.`}
      </p>
      <Button asChild className="wide">
        <Link to="/pro">
          <Icon name="crown" />
          Ver quem é
        </Link>
      </Button>
      <p className="quem-quer-nota">Com o Pro ou o Premium, as fotos aparecem.</p>
    </section>
  );
}
