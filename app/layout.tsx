import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/archivo/wdth.css'
import './stil.css'

export const metadata: Metadata = {
  title: { default: 'Naše procene', template: '%s, Naše procene' },
  description: 'NFL procene, dnevnik i merenje',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#17493a' },
    { media: '(prefers-color-scheme: dark)', color: '#0a2018' },
  ],
}

export default function Osnova({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr-Latn">
      <body>{children}</body>
    </html>
  )
}
