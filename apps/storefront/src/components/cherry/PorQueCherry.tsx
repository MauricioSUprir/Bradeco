import { copy } from "@/lib/copy";

const t = copy.cherry.porque;
const CORES = ["#F6B7C6", "#D9CCF2", "#F7D3BC", "#CDE6C4"];

/** Quatro motivos, cada um num círculo de cor com o número grande. */
export function PorQueCherry() {
  return (
    <section aria-labelledby="titulo-porque" className="container-bn pt-20 md:pt-28">
      <h2 id="titulo-porque" className="titulo-cherry text-center text-[clamp(2rem,4.2vw,3.25rem)] text-cacau">
        {t.titulo}
      </h2>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {t.itens.map((item, i) => (
          <li key={item.titulo} className="flex flex-col items-center text-center">
            <span
              aria-hidden="true"
              className="titulo-cherry flex h-20 w-20 items-center justify-center rounded-full text-[2.25rem] text-cacau"
              style={{ background: CORES[i % CORES.length] }}
            >
              {i + 1}
            </span>
            <h3 className="titulo-cherry mt-4 text-[1.5rem] text-cacau">{item.titulo}</h3>
            <p className="mt-2 max-w-[30ch] text-[0.9375rem] leading-relaxed text-grafite">{item.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
