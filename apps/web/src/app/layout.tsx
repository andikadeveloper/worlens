import type { ReactNode } from 'react'
import '@fontsource-variable/dm-sans'
import '../styles/atlas.css'
import '../features/finder/finder.css'
import '../../../../packages/ui/select.css'

const title = 'Worlens: Your Window to the World'
const description =
  'Browse a dated selection of earthquakes, explore the globe and open local event packs.'

export const metadata = {
  title,
  description,
  openGraph: { title, description },
  twitter: { card: 'summary', title, description },
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
