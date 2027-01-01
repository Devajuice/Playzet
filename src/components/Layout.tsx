import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'

const VARIANTS = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
} as const

const TRANSITION = {
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1] as const,
}

const NOTICE_KEY = 'playzet_dev_notice_dismissed'

/** Standard chrome: header, animated content slot, footer. */
export function Layout({ children }: { children: ReactNode }) {
  const [showNotice, setShowNotice] = useState(() => {
    if (typeof localStorage === 'undefined') return true
    return localStorage.getItem(NOTICE_KEY) !== '1'
  })

  const dismissNotice = () => {
    setShowNotice(false)
    try { localStorage.setItem(NOTICE_KEY, '1') } catch { /* private mode */ }
  }

  return (
    <>
      <Header />
      <div className="flex flex-1 flex-col pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-0">
        {showNotice && (
          <div className="mx-auto mt-3 w-full max-w-7xl px-3 sm:px-6 lg:px-8">
            <div className="flex items-start gap-3 rounded-xl border border-sodium/25 bg-sodium/10 px-4 py-3 text-sodium">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold tracking-[0.01em] text-mist-100">Still in development</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-mist-300">
                  Playzet is a work in progress. Some features and streams may be broken or unavailable.
                </p>
              </div>
              <button
                type="button"
                onClick={dismissNotice}
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-mist-400 transition-colors hover:bg-veil/[0.06] hover:text-mist-100"
                aria-label="Dismiss notice"
                title="Dismiss"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        )}
        <motion.main
          variants={VARIANTS}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={TRANSITION}
          className="relative flex-1"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(700px_240px_at_50%_0%,var(--glow-red),transparent_70%)] opacity-70"
          />
          {children}
        </motion.main>
        <Footer />
      </div>
    </>
  )
}

/** Full-bleed chrome for the video player: no header, no footer. */
export function ImmersiveLayout({ children }: { children: ReactNode }) {
  return (
    <motion.main
      variants={VARIANTS}
      initial="initial"
      animate="enter"
      exit="exit"
      transition={TRANSITION}
      className="min-h-dvh"
    >
      {children}
    </motion.main>
  )
}
