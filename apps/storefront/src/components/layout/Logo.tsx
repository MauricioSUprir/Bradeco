import { SimboloCereja } from "@/components/marca/SimboloCereja";

/**
 * Logo da Cherry Beauty — recriação vetorial da identidade da marca: o "C"
 * de cereja, "herry" em Fraunces bem pesada e "Beauty" em Lexend, tudo no
 * vinho da marca (#8F1239).
 *
 * Acessibilidade: o desenho é decorativo (aria-hidden) e o nome aparece uma
 * única vez, em sr-only, para o leitor de tela não repetir o texto visível.
 */
export function Logo({ altura = 28 }: { altura?: number }) {
  const corpo = altura * 0.9; // tamanho da letra do "Cherry"
  return (
    <span className="inline-flex items-center" style={{ height: altura }}>
      <span className="sr-only">Cherry Beauty</span>
      <span
        aria-hidden="true"
        className="inline-flex items-baseline whitespace-nowrap leading-none"
        style={{ color: "#8F1239" }}
      >
        <span
          className="inline-flex items-baseline"
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontWeight: 800,
            fontSize: corpo,
            letterSpacing: "-0.025em",
          }}
        >
          <SimboloCereja
            altura="0.98em"
            style={{ alignSelf: "flex-end", marginRight: "-0.04em", marginBottom: "-0.02em" }}
          />
          herry
        </span>
        <span
          style={{
            fontFamily: "var(--font-lexend), Arial, sans-serif",
            fontWeight: 500,
            fontSize: corpo * 0.64,
            marginLeft: corpo * 0.16,
          }}
        >
          Beauty
        </span>
      </span>
    </span>
  );
}
