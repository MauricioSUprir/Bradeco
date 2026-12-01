import Link from "next/link";
import { copy } from "@/lib/copy";
import { comBase } from "@/lib/caminho";
import { SimboloCereja } from "@/components/marca/SimboloCereja";

const t = copy.cherry.loja3d;

/** Bloco vinho chamando para a loja 3D, com uma foto de dentro dela num arco. */
export function Convite3D() {
  return (
    <section aria-labelledby="titulo-3d" className="container-bn pt-20 md:pt-28">
      <div className="relative grid items-center gap-10 overflow-hidden rounded-[40px] bg-vinho px-6 py-10 text-creme md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:px-12 md:py-14">
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-rosa">
            <SimboloCereja altura={14} cor="#F3DCE2" />
            {t.sobre}
          </p>
          <h2 id="titulo-3d" className="titulo-cherry mt-2 text-[clamp(2.25rem,4.6vw,3.75rem)] text-creme">
            {t.titulo}
          </h2>
          <p className="mt-4 max-w-[38ch] text-[1.0625rem] leading-relaxed text-creme/85">{t.texto}</p>
          <Link
            href="/loja-3d"
            className="mt-8 inline-flex h-14 items-center gap-2.5 rounded-full bg-creme px-8 text-[1rem] font-bold text-vinho transition-colors hover:bg-rosa"
          >
            <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M9 1.8 L15.5 5.4 V12.6 L9 16.2 L2.5 12.6 V5.4 Z M2.5 5.4 L9 9 L15.5 5.4 M9 9 V16.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            {t.cta}
          </Link>
        </div>
        <div className="relative">
          <div className="arco overflow-hidden border-[6px] border-rosa/40">
            {/* eslint-disable-next-line @next/next/no-img-element -- site estático */}
            <img src={comBase("/loja-3d-cherry.webp")} alt={t.alt} width={900} height={760} loading="lazy" className="block aspect-[9/7.6] w-full object-cover" />
          </div>
          {/* cerejas soltas, de enfeite */}
          <SimboloCereja altura={56} cor="#F6B7C6" className="absolute -left-4 top-8 hidden rotate-[-14deg] md:block" />
          <SimboloCereja altura={34} cor="#F3DCE2" className="absolute -right-1 bottom-10 hidden rotate-[18deg] md:block" />
        </div>
      </div>
    </section>
  );
}
