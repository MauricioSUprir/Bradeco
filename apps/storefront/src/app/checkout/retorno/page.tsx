import { Suspense } from "react";
import type { Metadata } from "next";
import { RetornoPagamento } from "@/components/checkout/RetornoPagamento";
import { TopoCheckout } from "@/components/checkout/TopoCheckout";

export const metadata: Metadata = {
  title: "Seu pedido",
  robots: { index: false },
};

/** Volta do Mercado Pago (back_urls da preferência, apps/servidor/src/pedidos.mjs). */
export default function PaginaRetorno() {
  return (
    <>
      <TopoCheckout />
      <main id="conteudo">
        <Suspense fallback={null}>
          <RetornoPagamento />
        </Suspense>
      </main>
    </>
  );
}
