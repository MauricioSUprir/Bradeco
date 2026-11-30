import { SimboloBradeco } from "@/components/marca/SimboloBradeco";

/**
 * Logo da Bradeco — recriação vetorial da versão principal do manual da marca
 * (docs/identidade/manual-da-marca.webp): "BRADECO" largo em Unbounded, com o
 * "A" trocado pelo duplo ângulo, e "Distribuidora" em laranja bem espaçado.
 * A cor das letras segue o texto da área (branco no topo preto, preto no
 * claro); o ângulo de dentro e a assinatura são sempre laranja.
 *
 * Acessibilidade: o desenho é decorativo (aria-hidden) e o nome aparece uma
 * única vez, em sr-only, para o leitor de tela não repetir o texto visível.
 */
export function Logo({ altura = 28 }: { altura?: number }) {
  const corpo = altura * 0.56; // tamanho das letras do BRADECO
  return (
    <span className="inline-flex flex-col items-start justify-center" style={{ height: altura }}>
      <span className="sr-only">Bradeco Distribuidora</span>
      <span
        aria-hidden="true"
        className="inline-flex items-end leading-none"
        style={{
          fontFamily: "var(--font-unbounded), Arial, sans-serif",
          fontWeight: 600,
          fontSize: corpo,
          color: "var(--bn-tinta)",
          whiteSpace: "nowrap",
        }}
      >
        BR
        <SimboloBradeco
          tamanho={corpo * 0.98}
          fino
          className="mx-[0.02em] mb-[0.02em] shrink-0"
        />
        DECO
      </span>
      <span
        aria-hidden="true"
        className="leading-none"
        style={{
          fontSize: altura * 0.21,
          fontWeight: 600,
          color: "var(--cor-assinatura, #FF761C)",
          letterSpacing: "0.42em",
          marginTop: altura * 0.12,
        }}
      >
        Distribuidora
      </span>
    </span>
  );
}
