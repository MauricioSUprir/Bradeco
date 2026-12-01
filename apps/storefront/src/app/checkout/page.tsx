import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutCherry } from "@/components/checkout/CheckoutCherry";
import { TopoCheckout } from "@/components/checkout/TopoCheckout";
import { copy } from "@/lib/copy";
import { VENDAS_ABERTAS } from "@/lib/vendas";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function PaginaCheckout() {
  // sem pagamento de verdade ligado, não há fechamento de compra (nem de demonstração)
  if (!VENDAS_ABERTAS) {
    return (
      <div className="container-bn max-w-xl py-16 text-center">
        <h1 className="font-titulo text-[clamp(1.75rem,4vw,2.5rem)] text-roxo">{copy.checkout.emBreveTitulo}</h1>
        <p className="mt-3 text-[1rem] text-grafite">{copy.carrinho.comprasEmBreve}</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-12 items-center rounded-[14px] bg-roxo px-7 text-[1rem] font-semibold text-white hover:bg-roxo-escuro"
        >
          {copy.checkout.emBreveVoltar}
        </Link>
      </div>
    );
  }
  return (
    <>
      <TopoCheckout />
      <main id="conteudo">
        <CheckoutCherry />
      </main>
    </>
  );
}
