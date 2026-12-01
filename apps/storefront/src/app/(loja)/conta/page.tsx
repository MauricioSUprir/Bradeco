import type { Metadata } from "next";
import { PaginaConta } from "@/components/conta/PaginaConta";
import { ContaEmBreve } from "@/components/conta/ContaEmBreve";
import { CONTAS_ABERTAS } from "@/lib/contas";

export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };

/** conta de verdade só com o servidor e o e-mail ligados (lib/contas.ts) */
export default function RotaConta() {
  return CONTAS_ABERTAS ? <PaginaConta /> : <ContaEmBreve />;
}
