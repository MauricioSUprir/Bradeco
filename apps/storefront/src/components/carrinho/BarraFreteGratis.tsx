"use client";

import { copy } from "@/lib/copy";
import { FRETE_GRATIS_CENTAVOS, formatarPreco } from "@/lib/preco";

/**
 * Quanto falta para o frete grátis (regra da Cherry: acima de R$ 199). Só
 * aparece com as compras abertas (FRETE_GRATIS_CENTAVOS vale 0 antes disso).
 */
export function BarraFreteGratis({ subtotalCentavos }: { subtotalCentavos: number }) {
  if (FRETE_GRATIS_CENTAVOS <= 0) return null;
  const pct = Math.min(100, (subtotalCentavos / FRETE_GRATIS_CENTAVOS) * 100);
  const atingiu = subtotalCentavos >= FRETE_GRATIS_CENTAVOS;
  const falta = FRETE_GRATIS_CENTAVOS - subtotalCentavos;

  return (
    <div className="rounded-[16px] bg-rosa p-3" aria-live="polite">
      <p className={`text-[0.875rem] font-semibold ${atingiu ? "text-sucesso" : "text-cacau"}`}>
        {atingiu ? copy.carrinho.freteGratisAtingido : copy.carrinho.freteGratisFaltam(formatarPreco(falta))}
      </p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={copy.carrinho.freteGratisRotulo}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${atingiu ? "bg-sucesso" : "bg-vinho"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
