import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/** token aleatório para sessão (vai só para o navegador; o servidor guarda o hash) */
export const gerarToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");
export const gerarCodigo = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

export function iguaisSeguro(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export const normalizarEmail = (v) => String(v ?? "").trim().toLowerCase();
export const emailValido = (v) => /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i.test(String(v ?? "")) && String(v).length <= 254;

/** lê "Authorization: Bearer <token>" */
export function tokenDoCabecalho(req) {
  const h = String(req.headers?.authorization ?? "");
  return h.startsWith("Bearer ") ? h.slice(7).trim() : "";
}
