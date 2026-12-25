import type { ReactNode } from 'react'
import '../styles/atlas.css'
import '../features/finder/finder.css'
export const metadata = {
  title: 'Worlens — World Events Globe',
  description:
    'Browse a dated selection of earthquakes, explore the globe and open local event packs.',
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
