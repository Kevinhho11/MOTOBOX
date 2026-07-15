import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Quantico } from 'next/font/google'
import { Loader } from '@/components/loader'
import './globals.css'

const quanticoHeading = Quantico({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['400', '700'],
})
const quanticoSans = Quantico({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '700'],
})

export const metadata: Metadata = {
  title: 'MOTOBOX Premium | Lavado de Motos Premium',
  description:
    'MOTOBOX - Lavado premium de motos. Secado manual • PS5 • Xbox • Cafetería • WiFi • Zona de descanso',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${quanticoHeading.variable} ${quanticoSans.variable}`}>
      <body className="font-sans antialiased bg-background">
        <Loader />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
