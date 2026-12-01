import Link from "next/link";
import { copy } from "@/lib/copy";
import { SimboloCereja } from "@/components/marca/SimboloCereja";

/**
 * Título de seção da Cherry: um sobretítulo pequeno com a cerejinha, o título
 * grande na serifa macia e, à direita, a pílula "Ver tudo".
 */
export function TituloSecao({
  id,
  children,
  link,
  sobre,
  centro = false,
}: {
  id?: string;
  children: React.ReactNode;
  link?: string;
  /** sobretítulo (ex.: "Seleção da casa") */
  sobre?: string;
  centro?: boolean;
}) {
  return (
    <div className={`flex gap-x-6 gap-y-3 ${centro ? "flex-col items-center text-center" : "flex-wrap items-end justify-between"}`}>
      <div className={centro ? "flex flex-col items-center" : ""}>
        {sobre && (
          <p className="mb-2 inline-flex items-center gap-2 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-vinho">
            <SimboloCereja altura={14} />
            {sobre}
          </p>
        )}
        <h2 id={id} className="titulo-cherry text-[clamp(2rem,4.2vw,3.25rem)] text-cacau">
          {children}
        </h2>
      </div>
      {link && (
        <Link
          href={link}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-cacau/20 px-5 text-[0.875rem] font-semibold text-cacau transition-colors hover:border-vinho hover:bg-vinho hover:text-white"
        >
          {copy.cherry.verTudo} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
