import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BluxProvider } from '@bluxcc/react'
import { BluxDemo, bluxConfig } from './blux'
import './index.css'

// BluxProvider initializes the SDK and must wrap anything that uses Blux hooks.
// It also supplies the TanStack QueryClient the data hooks depend on, so you
// don't need your own <QueryClientProvider>. Everything else lives in blux.tsx —
// swap <BluxDemo /> for your own app when you're ready.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BluxProvider config={bluxConfig}>
      <BluxDemo />
    </BluxProvider>
  </StrictMode>,
)
