import type { MetadataRoute } from "next";
import { NEGOCIO } from "@/lib/negocio";
import { PREVIA } from "@/lib/previa";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // prévia: nada entra na busca até o lançamento
  if (PREVIA) return { rules: { userAgent: "*", disallow: "/" } };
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
