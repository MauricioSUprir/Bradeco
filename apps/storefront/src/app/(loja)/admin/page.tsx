import type { Metadata } from "next";
import { PainelAdmin } from "@/components/conta/PainelAdmin";
import { ContaEmBreve } from "@/components/conta/ContaEmBreve";
import { CONTAS_ABERTAS } from "@/lib/contas";
import { copy } from "@/lib/copy";

export const metadata: Metadata = { title: "Painel do administrador", robots: { index: false } };

/** o painel depende do login de verdade: sem ele, não abre (lib/contas.ts) */
export default function RotaAdmin() {
  return CONTAS_ABERTAS ? <PainelAdmin /> : <ContaEmBreve titulo={copy.cherry.contaEmBreve.painel} />;
}
