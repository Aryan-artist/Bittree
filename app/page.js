"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { THEME_LIST, getTheme } from "@/lib/themes"

const FAQS = [
  {
    q: "How fast can I publish my Bittree?",
    a: "Under 60 seconds. Pick your handle, add your links, choose a theme, and your live page is immediately reachable at your handle URL.",
  },
  {
    q: "Can I add links without typing https:// every time?",
    a: "Yes! Bittree automatically normalizes links like instagram.com/you or github.com/you so every button opens cleanly in a new tab.",
  },
  {
    q: "Is Bittree mobile-friendly for Instagram and TikTok bios?",
    a: "Every public profile page is built mobile-first with touch-friendly link cards, safe image fallbacks, and one-tap link sharing.",
  },
  {
    q: "What happens if someone visits a handle that isn't claimed yet?",
    a: "They see a clean availability page with a direct button to claim that handle right away.",
  },
]

const SAMPLE_LINKS = [
  { linktext: "Portfolio & Case Studies", link: "https://nextjs.org" },
  { linktext: "Latest YouTube Breakdown", link: "https://youtube.com" },
  { linktext: "Newsletter — Weekly Notes", link: "https://github.com" },
]

export default function Home() {
  const router = useRouter()
  const [text, setText] = useState("")
  const [selectedThemeId, setSelectedThemeId] = useState("classic")

  const [discoverHandle, setDiscoverHandle] = useState("")
  const [discoverLoading, setDiscoverLoading] = useState(false)
  const [discoverResult, setDiscoverResult] = useState(null)

  const [openFaq, setOpenFaq] = useState(0)

  const selectedTheme = getTheme(selectedThemeId)

  const createTree = (e) => {
    e?.preventDefault()
    const clean = text.trim().replace(/^@+/, "").toLowerCase()
    if (clean) {
      router.push(`/generate?handle=${encodeURIComponent(clean)}`)
    } else {
      router.push("/generate")
    }
  }

  const checkHandleAvailability = async (e) => {
    e.preventDefault()
    const clean = discoverHandle.trim().replace(/^@+/, "").toLowerCase()
    if (!clean) {
      setDiscoverResult({ type: "error", message: "Enter a handle to check or visit." })
      return
    }
    setDiscoverLoading(true)
    setDiscoverResult(null)
    try {
      const res = await fetch(`/api/add?handle=${encodeURIComponent(clean)}`)
      const data = await res.json()
      if (!res.ok) {
        setDiscoverResult({ type: "error", message: data.message || "Could not check handle." })
        return
      }
      if (data.exists) {
        setDiscoverResult({
          type: "exists",
          handle: data.handle,
          message: `@${data.handle} already has a live Bittree!`,
        })
      } else if (data.available) {
        setDiscoverResult({
          type: "available",
          handle: data.handle,
          message: `@${data.handle} is available to claim right now.`,
        })
      } else {
        setDiscoverResult({
          type: "error",
          message: `@${data.handle} is reserved. Try another handle.`,
        })
      }
    } catch {
      setDiscoverResult({ type: "error", message: "Network error while checking handle." })
    } finally {
      setDiscoverLoading(false)
    }
  }

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-[#d2e823] pt-28 sm:pt-32 lg:pt-36 pb-16 sm:pb-24 px-4 sm:px-8 lg:px-14">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="flex flex-col gap-5 sm:gap-6">
            <span className="inline-flex items-center self-start px-3.5 py-1.5 rounded-full bg-[#254f1a]/10 text-[#254f1a] font-bold text-xs sm:text-sm tracking-wide">
              One link. All your worlds.
            </span>

            <h1 className="text-[#254f1a] text-4xl sm:text-6xl xl:text-[74px] leading-[1.06] font-extrabold tracking-tight">
              A link in bio built for you.
            </h1>

            <p className="text-[#254f1a]/90 text-base sm:text-lg leading-relaxed max-w-xl">
              Share everything you create, curate, and sell from Instagram, TikTok, X, YouTube, and beyond—all behind one fast, customizable Bittree URL.
            </p>

            <form
              onSubmit={createTree}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full max-w-xl pt-1"
            >
              <div className="flex items-center bg-white rounded-xl sm:rounded-full px-4 py-3.5 shadow-sm ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-[#254f1a] sm:flex-1">
                <span className="text-slate-500 font-semibold text-sm sm:text-base select-none">
                  bittree/
                </span>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full bg-transparent text-slate-900 font-medium text-sm sm:text-base focus:outline-none pl-0.5"
                  type="text"
                  aria-label="Choose your Bittree handle"
                  placeholder="yourname"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer bg-[#254f1a] hover:bg-[#1b3b12] active:scale-[0.98] text-white rounded-full px-7 sm:px-8 py-3.5 sm:py-4 font-bold text-sm sm:text-base transition-all shadow-md shrink-0"
              >
                Get started for free
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#254f1a]/85 font-medium">
              <span>Quick try:</span>
              {["creator", "devstudio", "musicclub"].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setText(sample)}
                  className="cursor-pointer px-3 py-1 rounded-full bg-[#254f1a]/10 hover:bg-[#254f1a]/20 text-[#254f1a] transition-colors"
                >
                  @{sample}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="relative w-full max-w-md lg:max-w-xl">
              <Image
                src="/home.png"
                alt="Bittree link-in-bio showcase"
                width={760}
                height={760}
                priority
                className="w-full h-auto rounded-3xl shadow-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Templates & Interactive Customizer Section (replaces previously empty blue section) */}
      <section
        id="templates"
        className="bg-[#2665d6] text-white py-16 sm:py-24 px-4 sm:px-8 lg:px-14 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Interactive Live Card Preview */}
          <div className="flex justify-center order-2 lg:order-1">
            <div className="w-full max-w-sm rounded-[2.25rem] p-3 bg-slate-950/35 backdrop-blur-md shadow-2xl border border-white/15">
              <div
                className={`rounded-[1.75rem] ${selectedTheme.bgClass} ${selectedTheme.textClass} p-6 sm:p-7 flex flex-col items-center text-center transition-all duration-300`}
              >
                <div
                  className={`w-20 h-20 rounded-full bg-white/20 ring-4 ${selectedTheme.ringClass} flex items-center justify-center text-2xl font-extrabold mb-3`}
                >
                  M
                </div>
                <p className="font-bold text-lg">@maya.creates</p>
                <p className={`text-xs sm:text-sm mt-1 mb-5 ${selectedTheme.subtextClass}`}>
                  Product designer &amp; filmmaker sharing tools, templates, and weekly notes.
                </p>

                <div className="w-full flex flex-col gap-2.5">
                  {SAMPLE_LINKS.map((item) => (
                    <a
                      key={item.linktext}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-between ${selectedTheme.cardClass}`}
                    >
                      <span className="truncate">{item.linktext}</span>
                      <span aria-hidden="true" className="text-xs opacity-70 ml-2">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>

                <Link
                  href={`/generate?theme=${selectedTheme.id}`}
                  className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full border transition-colors ${selectedTheme.badgeClass}`}
                >
                  Use {selectedTheme.name} template →
                </Link>
              </div>
            </div>
          </div>

          {/* Template Controls & Copy */}
          <div className="flex flex-col gap-5 order-1 lg:order-2">
            <span className="inline-flex items-center self-start px-3.5 py-1.5 rounded-full bg-white/15 text-white font-semibold text-xs sm:text-sm">
              Live Theme Preview
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              Create and customize your Bittree in minutes.
            </h2>
            <p className="text-blue-100 text-base sm:text-lg leading-relaxed">
              Switch palettes with one click, preview how your links feel on mobile, and launch straight into the builder with your chosen look pre-selected.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {THEME_LIST.map((theme) => {
                const active = theme.id === selectedThemeId
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedThemeId(theme.id)}
                    className={`cursor-pointer flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? "bg-white text-slate-900 border-white shadow-lg scale-[1.01]"
                        : "bg-white/10 hover:bg-white/20 text-white border-white/20"
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-full shrink-0 border border-black/15 shadow-inner"
                      style={{ backgroundColor: theme.swatchHex }}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{theme.name}</p>
                      <p className={`text-xs ${active ? "text-slate-600" : "text-blue-100"}`}>
                        {theme.badge}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/generate?theme=${selectedTheme.id}`}
                className="bg-[#d2e823] hover:bg-[#ddf04a] text-[#1a3812] font-bold px-7 py-3.5 rounded-full transition-colors shadow-md"
              >
                Build with {selectedTheme.name}
              </Link>
              <a
                href="#discover"
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-6 py-3.5 rounded-full transition-colors"
              >
                Check Handle Availability
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Discover & Features Section */}
      <section
        id="discover"
        className="bg-[#502274] text-white py-16 sm:py-24 px-4 sm:px-8 lg:px-14 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-14">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#e9c0e9]">
                Instant Handle Lookup
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold mt-2">
                Find a creator or check if your handle is free
              </h2>
              <p className="text-purple-100 mt-3 text-sm sm:text-base">
                Jump straight to any published Bittree profile or verify handle availability against the live database before you build.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <form onSubmit={checkHandleAvailability} className="flex flex-col sm:flex-row gap-3">
                <div className="flex items-center bg-white rounded-xl px-4 py-3 flex-1">
                  <span className="text-slate-500 font-semibold text-sm select-none">@</span>
                  <input
                    type="text"
                    value={discoverHandle}
                    onChange={(e) => {
                      setDiscoverHandle(e.target.value)
                      setDiscoverResult(null)
                    }}
                    placeholder="Enter handle (e.g. harry)"
                    className="w-full bg-transparent text-slate-900 font-medium text-sm sm:text-base focus:outline-none pl-1"
                  />
                </div>
                <button
                  type="submit"
                  disabled={discoverLoading}
                  className="cursor-pointer bg-[#e9c0e9] hover:bg-[#f2d4f2] disabled:opacity-60 text-slate-950 font-bold px-6 py-3 rounded-xl transition-colors shrink-0"
                >
                  {discoverLoading ? "Checking..." : "Check Handle"}
                </button>
              </form>

              {discoverResult && (
                <div
                  className={`rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm font-medium ${
                    discoverResult.type === "error"
                      ? "bg-rose-500/20 border border-rose-300/40 text-rose-100"
                      : "bg-emerald-500/20 border border-emerald-300/40 text-emerald-50"
                  }`}
                >
                  <span>{discoverResult.message}</span>
                  {discoverResult.type === "exists" && (
                    <Link
                      href={`/${encodeURIComponent(discoverResult.handle)}`}
                      className="bg-white text-slate-900 font-bold px-4 py-1.5 rounded-full text-xs hover:bg-purple-100 transition-colors"
                    >
                      Open Profile →
                    </Link>
                  )}
                  {discoverResult.type === "available" && (
                    <Link
                      href={`/generate?handle=${encodeURIComponent(discoverResult.handle)}`}
                      className="bg-[#d2e823] text-[#1a3812] font-bold px-4 py-1.5 rounded-full text-xs hover:bg-[#ddf04a] transition-colors"
                    >
                      Claim Now →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <div id="features" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 border border-white/10 rounded-3xl p-6 sm:p-7">
              <div className="w-11 h-11 rounded-2xl bg-[#d2e823] text-[#1a3812] font-extrabold flex items-center justify-center mb-4">
                01
              </div>
              <h3 className="text-xl font-bold mb-2">Unlimited Links</h3>
              <p className="text-purple-100/90 text-sm leading-relaxed">
                Add, reorder, or remove as many links as you need with automatic URL normalization so broken protocols never strand visitors.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-3xl p-6 sm:p-7">
              <div className="w-11 h-11 rounded-2xl bg-[#e9c0e9] text-slate-900 font-extrabold flex items-center justify-center mb-4">
                02
              </div>
              <h3 className="text-xl font-bold mb-2">Real-Time Mobile Preview</h3>
              <p className="text-purple-100/90 text-sm leading-relaxed">
                See every change—handle, bio, avatar, links, and color theme—live inside a mobile preview before hitting publish.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 rounded-3xl p-6 sm:p-7">
              <div className="w-11 h-11 rounded-2xl bg-sky-300 text-slate-900 font-extrabold flex items-center justify-center mb-4">
                03
              </div>
              <h3 className="text-xl font-bold mb-2">One-Tap Sharing</h3>
              <p className="text-purple-100/90 text-sm leading-relaxed">
                Every public Bittree page includes a built-in Share / Copy Link button and graceful avatar fallbacks across all screen sizes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & FAQ Section */}
      <section
        id="pricing"
        className="bg-[#f3f3f1] text-slate-900 py-16 sm:py-24 px-4 sm:px-8 lg:px-14 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="text-slate-600 mt-3 text-base sm:text-lg">
              Everything you need to launch a fast, responsive link-in-bio page today—zero paywalls.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
            <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-sm border border-slate-200 flex flex-col justify-between gap-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                  Available Now
                </span>
                <h3 className="text-2xl font-extrabold mt-3">Creator Free</h3>
                <p className="text-4xl font-extrabold mt-2">
                  $0 <span className="text-sm font-medium text-slate-500">/ forever</span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li>✓ Custom handle URL (bittree/you)</li>
                  <li>✓ Up to 25 links per page</li>
                  <li>✓ 4 curated themes &amp; live builder preview</li>
                  <li>✓ One-tap share &amp; mobile-first layout</li>
                </ul>
              </div>
              <Link
                href="/generate"
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-full transition-colors"
              >
                Create your Bittree
              </Link>
            </div>

            <div className="bg-[#254f1a] text-white rounded-3xl p-7 sm:p-8 shadow-lg flex flex-col justify-between gap-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#d2e823] text-[#1a3812] font-bold text-xs">
                  Built for Teams &amp; Creators
                </span>
                <h3 className="text-2xl font-extrabold mt-3">Custom Themes</h3>
                <p className="text-4xl font-extrabold mt-2">
                  Included <span className="text-sm font-medium text-[#d2e823]">in Builder</span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-emerald-50/90">
                  <li>✓ Royal Plum, Lime Forest, Midnight &amp; Sunset</li>
                  <li>✓ Smart URL validation &amp; safe redirects</li>
                  <li>✓ Instant handle lookup &amp; availability check</li>
                  <li>✓ Zero-config responsive profile cards</li>
                </ul>
              </div>
              <a
                href="#templates"
                className="w-full text-center bg-[#d2e823] hover:bg-[#ddf04a] text-[#1a3812] font-bold py-3.5 rounded-full transition-colors"
              >
                Preview Templates
              </a>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div id="faq" className="max-w-3xl mx-auto w-full scroll-mt-24">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="flex flex-col gap-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={item.q}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="cursor-pointer w-full px-5 sm:px-6 py-4 text-left font-bold text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-sm sm:text-base">{item.q}</span>
                      <span className="text-xl leading-none text-slate-500 shrink-0">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#254f1a] text-[#f4fce3] py-12 px-4 sm:px-8 lg:px-14">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <p className="text-xl font-extrabold tracking-tight">Bittree</p>
            <p className="text-sm text-[#d2e823]/90 mt-1">
              One link to share everything you create.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-sm font-medium">
            <a href="#templates" className="hover:text-[#d2e823] transition-colors">
              Templates
            </a>
            <a href="#discover" className="hover:text-[#d2e823] transition-colors">
              Discover
            </a>
            <a href="#pricing" className="hover:text-[#d2e823] transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#d2e823] transition-colors">
              FAQ
            </a>
            <Link
              href="/generate"
              className="bg-[#d2e823] text-[#1a3812] font-bold px-5 py-2 rounded-full hover:bg-[#ddf04a] transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
