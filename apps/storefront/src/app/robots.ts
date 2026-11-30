import type { MetadataRoute } from "next";
import { NEGOCIO } from "@/lib/negocio";
import { MOSTRAR_SELETOR } from "@/lib/visual";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // build de comparação dos visuais: nada entra na busca
  if (MOSTRAR_SELETOR) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // páginas de uso pessoal ou restrito não entram na busca
      disallow: ["/checkout", "/conta", "/admin"],
    },
    // cada loja aponta para o próprio mapa do site
    sitemap: `${NEGOCIO.site}/sitemap.xml`,
  };
}
