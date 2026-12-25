import { GuardaConta } from '@/components/devo/moderacao/guarda-conta'
import type { Metadata, Viewport } from 'next'
import {
  Almendra,
  Cinzel,
  Cormorant_Garamond,
  EB_Garamond,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Oswald,
  UnifrakturMaguntia,
} from 'next/font/google'
import './globals.css'

/**
 * Cloudflare Web Analytics (opcional, sem cookies). Desligado se não houver token no build
 * (`NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN`, ver docs/DEPLOY-CLOUDFLARE.md).
 */
const cfBeaconToken = process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN?.trim()

const cardBanner = Almendra({ subsets: ['latin'], weight: '700', variable: '--font-card-banner', preload: false })
const cardTitle = Cinzel({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-card-title', preload: false })
const cardBody = EB_Garamond({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], variable: '--font-card-body', preload: false })

const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans', preload: false,
})

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono', preload: false,
})

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  // 300 = serifada fina dos títulos do interior (RECORD FILE, CARTAS DEVO)
  weight: ['300', '400', '500', '600'],
  variable: '--font-cormorant', preload: false,
})

/** Fonte de impacto do "Tribunal do Relógio": números grandes e títulos curtos (ver IDENTIDADE.md). */
const impact = Oswald({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-oswald', preload: false,
})

const blackletter = UnifrakturMaguntia({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-unifraktur', preload: false,
})

export const metadata: Metadata = {
  title: 'DEADLY VOTE — Record System · DEVO',
  description: 'Sistema oficial de registro de participantes e jogos do DEADLY VOTE. Vigie o seu pulso e jogue para ganhar horas.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'DEVO',
    statusBarStyle: 'black-translucent',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#090b0f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${blackletter.variable} ${sans.variable} ${mono.variable} ${cardBanner.variable} ${cardTitle.variable} ${cardBody.variable} ${impact.variable}`}>
      <head>
        {/* O navegador dispara beforeinstallprompt antes do React hidratar; guardamos o evento para o botão de instalar. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__devoInstallEvent=e;window.dispatchEvent(new Event('devo:installable'))});",
          }}
        />
      </head>
      <body className="font-serif antialiased">
        {children}
        <GuardaConta />
        {process.env.NODE_ENV === 'production' && cfBeaconToken && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfBeaconToken })}
          />
        )}
      </body>
    </html>
  )
}
