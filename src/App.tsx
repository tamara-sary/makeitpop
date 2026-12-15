import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { initAnalytics } from './lib/analytics'
import { ConsentCard } from './components/ConsentCard'
import { useEffect, type ReactNode } from 'react'
import { MenuBar, PrototypeNote, ToastProvider } from './components/ui'
import { AuthProvider } from './lib/auth'
import { installClickSounds } from './lib/sound'
import { Analytics } from '@vercel/analytics/react'
import AuthCallback from './pages/AuthCallback'
import DayPage from './pages/DayPage'
import Archive from './pages/Archive'
import SteamRoom from './pages/SteamRoom'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Academy from './pages/Academy'
import KidsLanding from './pages/KidsLanding'
import KidsBeta from './pages/KidsBeta'
import { DinoLesson } from './components/DinoLesson'

// Supabase sends people to the Site URL (often "/") when /auth/callback isn't on its Redirect URLs list.
// If a sign-in token or error lands on any other page, hand it to the callback instead of dropping it.
function CatchAuthRedirect() {
  const { pathname, search, hash } = useLocation()
  const nav = useNavigate()
  useEffect(() => {
    if (pathname === '/auth/callback') return
    const q = new URLSearchParams(search)
    if (/(^|[#&])(access_token|error_description)=/.test(hash) || (q.has('code') && pathname === '/')) {
      nav('/auth/callback' + search + hash, { replace: true })
    }
  }, [pathname, search, hash, nav])
  return null
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Day pages are a full-screen editor, so they skip the centred column.
function Main({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const editor = pathname === '/today' || pathname.startsWith('/day/')
  // the landing is a full-bleed poster: no grid, no max width
  if (pathname === '/') return <main className="min-w-0">{children}</main>
  return <main className={editor ? 'grid gap-12 pb-8' : 'mx-auto grid max-w-7xl gap-12 px-4 py-8 sm:py-10'}>{children}</main>
}

export default function App() {
  useEffect(() => installClickSounds(), [])
  useEffect(() => initAnalytics(), [])
  return (
    <BrowserRouter>
      <AuthProvider>
      <ToastProvider>
        <CatchAuthRedirect />
        <ScrollTop />
        <MenuBar />
        <Main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/today" element={<DayPage />} />
            <Route path="/day/:n" element={<DayPage />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/academy" element={<Academy />} />
            <Route path="/kids" element={<KidsLanding />} />
            <Route path="/kids/beta" element={<KidsBeta />} />
            <Route path="/steam-room" element={<SteamRoom />} />
            <Route path="/dino-game" element={<DinoLesson />} />
            <Route path="/me" element={<Profile />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/how-it-works" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <PrototypeNote />
        </Main>
      </ToastProvider>
      </AuthProvider>
      {/* Vercel Web Analytics: cookieless page views (no consent banner needed) */}
      <Analytics />
      <ConsentCard />
    </BrowserRouter>
  )
}
