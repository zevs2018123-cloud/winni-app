import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import '@fontsource/onest/cyrillic-400.css'
import '@fontsource/onest/latin-400.css'
import '@fontsource/onest/cyrillic-600.css'
import '@fontsource/onest/latin-600.css'
import '@fontsource/onest/cyrillic-800.css'
import '@fontsource/onest/latin-800.css'
import '@fontsource/unbounded/cyrillic-700.css'
import '@fontsource/unbounded/latin-700.css'
import '@fontsource/source-serif-4/cyrillic-400.css'
import '@fontsource/source-serif-4/latin-400.css'
import '@fontsource/geologica/cyrillic-600.css'
import '@fontsource/geologica/latin-600.css'
import '@fontsource/geologica/cyrillic-700.css'
import '@fontsource/geologica/latin-700.css'
import '@fontsource/golos-text/cyrillic-400.css'
import '@fontsource/golos-text/latin-400.css'
import '@fontsource/golos-text/cyrillic-500.css'
import '@fontsource/golos-text/latin-500.css'
import '@fontsource/golos-text/cyrillic-600.css'
import '@fontsource/golos-text/latin-600.css'
import './landing-variants.css'
import './landing-v.css'
import './landing-v2.css'
import './styles.css'
import './start.css'
import { StoreProvider, useStore, useRoute, go } from './store.jsx'
import { ToastProvider } from './ui.jsx'
import { Shell, LoginModal, Welcome, Tour } from './shell.jsx'
import Landing from './pages/landing/Switch.jsx'
import StartSwitch from './pages/start/Switch.jsx'
import Services from './pages/Services.jsx'
import Works from './pages/Works.jsx'
import Cabinet from './pages/Cabinet.jsx'
import Learn from './pages/Learn.jsx'
import PhotoFlow from './flows/PhotoFlow.jsx'
import PriceFlow from './flows/PriceFlow.jsx'
import PresFlow from './flows/PresFlow.jsx'
import PostFlow from './flows/PostFlow.jsx'
import Assistant from './flows/Assistant.jsx'
import HouseFlow from './flows/HouseFlow.jsx'
import { StoriesFlow, AdFlow, VideoFlow, PortraitsFlow } from './flows/Creative.jsx'

const PAGES = {
  '/home': { C: StartSwitch, wide: true },
  '/services': { C: Services },
  '/works': { C: Works, wide: true },
  '/cabinet': { C: Cabinet },
  '/learn': { C: Learn, wide: true },
  '/photo': { C: PhotoFlow },
  '/price': { C: PriceFlow },
  '/pres': { C: PresFlow, wide: true },
  '/post': { C: PostFlow },
  '/coach': { C: Assistant, props: { kind: 'coach' } },
  '/mentor': { C: Assistant, props: { kind: 'mentor' } },
  '/house': { C: HouseFlow },
  '/stories': { C: StoriesFlow },
  '/ad': { C: AdFlow },
  '/video': { C: VideoFlow },
  '/portraits': { C: PortraitsFlow }
}

function App() {
  const { state } = useStore()
  const { path, query } = useRoute()
  const [login, setLogin] = useState(null)

  useEffect(() => {
    if (state.user && (path === '/' || path === '')) go('/home')
  }, [state.user, path])

  if (!state.user || path === '/about') {
    const wanted = PAGES[path] && !state.user
    return (
      <>
        <Landing onLogin={(reason) => setLogin({ reason })} query={query} loggedIn={!!state.user} />
        {(login || wanted) && (
          <LoginModal reason={login?.reason || (wanted ? 'Войдите, чтобы открыть эту функцию. Это займёт полминуты.' : null)} onClose={() => { setLogin(null); if (wanted) go('/') }} />
        )}
      </>
    )
  }

  const page = PAGES[path] || PAGES['/home']
  const { C } = page
  return (
    <Shell path={path} wide={page.wide} bleed={path === '/home' && (state.startPick || 'new') === 'new'}>
      <C query={query} key={path} {...(page.props || {})} />
      <Welcome />
      <Tour />
    </Shell>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </StoreProvider>
  </React.StrictMode>
)
