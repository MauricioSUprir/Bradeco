"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Monta o conteúdo só quando ele chega perto da tela (uma tela e meia antes).
 * Até lá fica um espaço do tamanho certo, então nada pula quando aparece.
 *
 * Serve às prateleiras da home: com mais de 170 produtos, montar tudo de uma
 * vez deixava o celular ocupado por segundos antes de responder ao toque.
 * Sem IntersectionObserver (navegador muito antigo), monta na hora.
 */
export function Adiado({ altura, children }: { altura: string; children: React.ReactNode }) {
  const [montado, setMontado] = useState(false);
  const lugar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lugar.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMontado(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setMontado(true);
          obs.disconnect();
        }
      },
      { rootMargin: "150% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (montado) return <>{children}</>;
  return <div ref={lugar} aria-hidden="true" style={{ minHeight: altura }} />;
}
