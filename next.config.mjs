import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Versão do Sistema v3 (public/v3): muda quando um .css ou .js dele muda, para o cache longo (public/_headers) nunca servir arquivo velho. */
function versaoV3() {
  const h = createHash('sha1')
  const raiz = join(process.cwd(), 'public', 'v3')
  for (const f of readdirSync(raiz, { recursive: true }).map(String).sort()) if (/\.(css|js)$/.test(f)) h.update(f.replace(/\\/g, '/')).update(readFileSync(join(raiz, f)))
  return h.digest('hex').slice(0, 10)
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { V3_VERSAO: versaoV3() },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Cloudflare (OpenNext): o `pg` carrega `pg-cloudflare` só no runtime workerd, por condição de export
  // que o Next não rastreia. Como pacotes externos, o OpenNext copia os dois inteiros com a condição
  // "workerd" (opennext.js.org/cloudflare/howtos/workerd). No Node nada muda: o `pg` já é externo.
  serverExternalPackages: ['pg', 'pg-cloudflare'],
}

export default nextConfig
