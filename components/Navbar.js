"use client"
import React, { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

const NAV_LINKS = [
  { label: "Templates", href: "/#templates" },
  { label: "Discover", href: "/#discover" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
]

const Navbar = () => {
  const pathname = usePathname()
  const router = useRouter()
  const showNavbar = ["/", "/generate"].includes(pathname)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [lookupOpen, setLookupOpen] = useState(false)
  const [lookupHandle, setLookupHandle] = useState("")
  const [lookupStatus, setLookupStatus] = useState(null)
  const [lookupLoading, setLookupLoading] = useState(false)

  useEffect(() => {
    // Close mobile menu on route changes — deferred to avoid synchronous setState in effect
    const timer = setTimeout(() => setMobileOpen(false), 0)
    return () => clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    if (!lookupOpen) return
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLookupOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [lookupOpen])

  if (!showNavbar) return null

  const cleanHandle = lookupHandle.trim().replace(/^@+/, "").toLowerCase()

  const handleLookupSubmit = async (e) => {
    e.preventDefault()
    if (!cleanHandle) {
      setLookupStatus({ type: "error", text: "Enter a handle to look up." })
      return
    }
    setLookupLoading(true)
    setLookupStatus(null)
    try {
      const res = await fetch(`/api/add?handle=${encodeURIComponent(cleanHandle)}`)
      const data = await res.json()
      if (data.exists) {
        setLookupOpen(false)
        setLookupHandle("")
        router.push(`/${encodeURIComponent(data.handle)}`)
      } else {
        setLookupStatus({
          type: "available",
          handle: cleanHandle,
          text: `@${cleanHandle} isn't claimed yet. Want to create it now?`,
        })
      }
    } catch {
      setLookupStatus({ type: "error", text: "Could not reach the server. Please try again." })
    } finally {
      setLookupLoading(false)
    }
  }

  return (
    <>
      <header className="fixed top-3 sm:top-5 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto max-w-7xl mx-auto bg-white/95 backdrop-blur-md shadow-lg border border-black/5 rounded-3xl lg:rounded-full px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-8 xl:gap-12">
              <Link
                href="/"
                className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#254f1a] rounded-md"
              >
                <Image
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  loading="eager"
                  src="/bittree.svg"
                  width={32}
                  height={32}
                  alt="Bittree logo"
                />
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900">
                  Bittree
                </span>
              </Link>

              <ul className="hidden lg:flex items-center gap-5 xl:gap-7 text-slate-800 text-[15px] font-medium">
                {NAV_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="px-2 py-1.5 rounded-lg hover:bg-slate-100 hover:text-black transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden md:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setLookupStatus(null)
                  setLookupOpen(true)
                }}
                className="cursor-pointer bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-900 transition-all px-5 py-2.5 rounded-xl font-semibold text-sm"
              >
                Log in
              </button>
              <Link
                href="/generate"
                className="bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-all shadow-sm"
              >
                Sign up free
              </Link>
            </div>

            <div className="flex md:hidden items-center gap-2">
              <Link
                href="/generate"
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-3.5 py-2 rounded-full text-xs transition-colors"
              >
                Create
              </Link>
              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="cursor-pointer p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 transition-colors"
              >
                {mobileOpen ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="lg:hidden mt-3 pt-3 border-t border-slate-200 flex flex-col gap-2">
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-slate-800 text-sm font-medium">
                {NAV_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex md:hidden items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    setLookupStatus(null)
                    setLookupOpen(true)
                  }}
                  className="cursor-pointer flex-1 bg-slate-100 hover:bg-slate-200 text-slate-900 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                >
                  Log in / Find Tree
                </button>
                <Link
                  href="/generate"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors"
                >
                  Sign up free
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      {lookupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lookup-modal-title"
          className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLookupOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id="lookup-modal-title" className="text-xl font-bold text-slate-900">
                  Open your Bittree
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Enter your handle to jump directly to your live profile page.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLookupOpen(false)}
                className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleLookupSubmit} className="flex flex-col gap-3">
              <div className="flex items-center bg-slate-100 rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-slate-900">
                <span className="text-slate-500 font-medium select-none mr-1">bittree/</span>
                <input
                  type="text"
                  autoFocus
                  value={lookupHandle}
                  onChange={(e) => {
                    setLookupHandle(e.target.value)
                    setLookupStatus(null)
                  }}
                  placeholder="yourhandle"
                  className="bg-transparent w-full focus:outline-none text-slate-900 font-medium"
                />
              </div>

              {lookupStatus?.type === "error" && (
                <p className="text-sm text-rose-600 font-medium">{lookupStatus.text}</p>
              )}

              {lookupStatus?.type === "available" && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-emerald-900 font-medium">{lookupStatus.text}</p>
                  <Link
                    href={`/generate?handle=${encodeURIComponent(lookupStatus.handle)}`}
                    onClick={() => setLookupOpen(false)}
                    className="shrink-0 bg-[#254f1a] hover:bg-[#1b3a12] text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                  >
                    Claim it
                  </Link>
                </div>
              )}

              <div className="flex items-center gap-2.5 mt-1">
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="cursor-pointer flex-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
                >
                  {lookupLoading ? "Checking..." : "Go to Bittree"}
                </button>
                <Link
                  href="/generate"
                  onClick={() => setLookupOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition-colors"
                >
                  Create New
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
