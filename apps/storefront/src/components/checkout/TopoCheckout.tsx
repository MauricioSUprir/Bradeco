import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

/** Topo enxuto do checkout: só o logo (volta para a loja) e o selo de compra segura. */
export function TopoCheckout() {
  return (
    <header className="border-b border-vinho/10 bg-creme">
      <div className="container-bn flex h-16 items-center justify-between">
        <Link href="/" aria-label="Cherry, voltar para a loja" className="rounded-full px-1">
          <Logo altura={34} />
        </Link>
        <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-cacau">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 7 V5 a4 4 0 0 1 8 0 V7 M3 7 H13 V14 H3 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          Compra segura
        </p>
      </div>
    </header>
  );
}
