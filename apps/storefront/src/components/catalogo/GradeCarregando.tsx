import { CardPorSlug } from "@/components/produto/CardPorSlug";
import { POR_PAGINA } from "@/lib/catalogo/paginacao";

/**
 * Fallback da <GradeFiltrada> no HTML estático. A grade lê os filtros da URL
 * (useSearchParams), então no export estático ela só aparece depois de o
 * JavaScript carregar — e, até lá, a página vinha vazia e o rodapé subia
 * para a tela, pulando para baixo quando os produtos chegavam (CLS 0,5).
 * Aqui a primeira página de produtos já vem pronta, no mesmo molde da grade.
 */
export function GradeCarregando({ slugs }: { slugs: string[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <div className="hidden lg:block" />
      <div>
        <div className="mb-4 h-10" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
          {slugs.slice(0, POR_PAGINA).map((s, i) => (
            <CardPorSlug key={s} slug={s} prioridade={i < 4} />
          ))}
        </div>
      </div>
    </div>
  );
}
