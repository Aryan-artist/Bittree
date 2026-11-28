"use client"
import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { THEME_LIST, getTheme } from "@/lib/themes"
import ProfileAvatar from "@/components/ProfileAvatar"

function normalizePreviewUrl(url) {
  const trimmed = (url || "").trim()
  if (!trimmed) return "#"
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function GenerateForm() {
  const searchParams = useSearchParams()
  const initialHandle = (searchParams.get("handle") || "").trim().replace(/^@+/, "").toLowerCase()
  const initialTheme = searchParams.get("theme") || "classic"

  const [links, setLinks] = useState([{ link: "", linktext: "" }])
  const [handle, setHandle] = useState(initialHandle)
  const [pic, setPic] = useState("")
  const [desc, setDesc] = useState("")
  const [themeId, setThemeId] = useState(getTheme(initialTheme).id)

  const [availability, setAvailability] = useState(null)
  const [checkingHandle, setCheckingHandle] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdHandle, setCreatedHandle] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (initialHandle) {
      const timer = setTimeout(() => setHandle(initialHandle), 0)
      return () => clearTimeout(timer)
    }
  }, [initialHandle])

  useEffect(() => {
    const timer = setTimeout(() => setThemeId(getTheme(initialTheme).id), 0)
    return () => clearTimeout(timer)
  }, [initialTheme])

  const activeTheme = getTheme(themeId)
  const cleanHandle = handle.trim().replace(/^@+/, "").toLowerCase()

  const handleLinkChange = (index, field, value) => {
    setLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const addLink = () => {
    if (links.length >= 25) {
      toast.info("Maximum of 25 links reached.")
      return
    }
    setLinks((prev) => [...prev, { link: "", linktext: "" }])
  }

  const removeLink = (index) => {
    if (links.length === 1) {
      setLinks([{ link: "", linktext: "" }])
      return
    }
    setLinks((prev) => prev.filter((_, i) => i !== index))
  }

  const moveLink = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= links.length) return
    setLinks((prev) => {
      const next = [...prev]
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      return next
    })
  }

  const checkAvailability = async () => {
    if (!cleanHandle) {
      toast.error("Please enter a handle first.")
      return
    }
    setCheckingHandle(true)
    setAvailability(null)
    try {
      const res = await fetch(`/api/add?handle=${encodeURIComponent(cleanHandle)}`)
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.message || "Could not check handle.")
        return
      }
      if (data.available) {
        setAvailability({ available: true, text: `@${data.handle} is available!` })
      } else {
        setAvailability({ available: false, text: `@${data.handle} is already taken or reserved.` })
      }
    } catch {
      toast.error("Unable to verify handle right now.")
    } finally {
      setCheckingHandle(false)
    }
  }

  const submitLinks = async (e) => {
    e.preventDefault()
    if (!cleanHandle) {
      toast.error("Please claim a handle in Step 1.")
      return
    }

    const nonEmptyLinks = links.filter((l) => l.linktext.trim() || l.link.trim())
    if (nonEmptyLinks.length === 0) {
      toast.error("Please add at least one link with a title and URL.")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          links: nonEmptyLinks,
          handle: cleanHandle,
          pic: pic.trim(),
          desc: desc.trim(),
          theme: themeId,
        }),
      })
      const result = await res.json()
      if (res.ok && result.success) {
        toast.success(result.message)
        setCreatedHandle(result.handle || cleanHandle)
        setAvailability(null)
      } else {
        toast.error(result.message || "Failed to create your Bittree.")
      }
    } catch {
      toast.error("Network error while creating your Bittree. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyCreatedUrl = async () => {
    if (!createdHandle || typeof window === "undefined") return
    const url = `${window.location.origin}/${createdHandle}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.info(`Your link: ${url}`)
    }
  }

  const resetForm = () => {
    setCreatedHandle("")
    setHandle("")
    setLinks([{ link: "", linktext: "" }])
    setPic("")
    setDesc("")
    setAvailability(null)
  }

  const previewLinks = links.filter((l) => l.linktext.trim() || l.link.trim())
  const hasValidMinimum =
    cleanHandle.length >= 2 &&
    links.some((l) => l.linktext.trim().length > 0 && l.link.trim().length > 0)

  return (
    <div className="bg-[#E9C0E9] min-h-screen pt-24 sm:pt-28 pb-16 px-4 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Builder Form */}
        <div className="lg:col-span-7 bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-8 shadow-xl border border-black/5">
          <div className="mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold">
              Bittree Builder
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Create your Bittree.
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5">
              Customize your handle, links, and theme—preview updates live as you type.
            </p>
          </div>

          {createdHandle && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <div>
                <p className="font-bold text-emerald-950 text-base">
                  🎉 @{createdHandle} is live!
                </p>
                <p className="text-sm text-emerald-800 mt-0.5">
                  Your Bittree has been saved and is ready to share anywhere.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/${encodeURIComponent(createdHandle)}`}
                  className="bg-[#254f1a] hover:bg-[#1a3812] text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors"
                >
                  View Live Page →
                </Link>
                <button
                  type="button"
                  onClick={copyCreatedUrl}
                  className="cursor-pointer bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-300 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
                >
                  {copied ? "Copied!" : "Copy Profile URL"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
                >
                  Create Another
                </button>
              </div>
            </div>
          )}

          <form onSubmit={submitLinks} className="flex flex-col gap-7">
            {/* Step 1 */}
            <section className="flex flex-col gap-2.5">
              <h2 className="font-bold text-lg text-slate-900">Step 1: Claim your Handle</h2>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex items-center bg-slate-100 rounded-xl px-3.5 py-2.5 flex-1 focus-within:ring-2 focus-within:ring-slate-900">
                  <span className="text-slate-500 font-semibold text-sm select-none">bittree/</span>
                  <input
                    value={handle}
                    onChange={(e) => {
                      setHandle(e.target.value)
                      setAvailability(null)
                    }}
                    type="text"
                    placeholder="yourhandle"
                    className="w-full bg-transparent text-slate-900 font-medium text-sm sm:text-base focus:outline-none pl-1"
                  />
                </div>
                <button
                  type="button"
                  onClick={checkAvailability}
                  disabled={checkingHandle}
                  className="cursor-pointer bg-slate-200 hover:bg-slate-300 disabled:opacity-60 text-slate-900 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors shrink-0"
                >
                  {checkingHandle ? "Checking..." : "Check Availability"}
                </button>
              </div>
              {availability && (
                <p
                  className={`text-xs sm:text-sm font-semibold ${
                    availability.available ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {availability.text}
                </p>
              )}
            </section>

            {/* Step 2 */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold text-lg text-slate-900">Step 2: Add Links</h2>
                <span className="text-xs font-semibold text-slate-500">
                  {links.length} / 25
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {links.map((item, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Link #{index + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Move link ${index + 1} up`}
                          disabled={index === 0}
                          onClick={() => moveLink(index, -1)}
                          className="cursor-pointer disabled:opacity-35 px-2 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label={`Move link ${index + 1} down`}
                          disabled={index === links.length - 1}
                          onClick={() => moveLink(index, 1)}
                          className="cursor-pointer disabled:opacity-35 px-2 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove link ${index + 1}`}
                          onClick={() => removeLink(index)}
                          className="cursor-pointer px-2.5 py-1 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={item.linktext}
                        onChange={(e) => handleLinkChange(index, "linktext", e.target.value)}
                        type="text"
                        placeholder="Title (e.g. Portfolio)"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 rounded-xl text-sm"
                      />
                      <input
                        value={item.link}
                        onChange={(e) => handleLinkChange(index, "link", e.target.value)}
                        type="text"
                        placeholder="URL (e.g. https://github.com/you)"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addLink}
                className="cursor-pointer self-start px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl transition-colors"
              >
                + Add another link
              </button>
            </section>

            {/* Step 3 */}
            <section className="flex flex-col gap-4">
              <h2 className="font-bold text-lg text-slate-900">
                Step 3: Theme, Avatar &amp; Bio
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {THEME_LIST.map((theme) => {
                  const selected = theme.id === themeId
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                      className={`cursor-pointer p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: theme.swatchHex }}
                      />
                      <span className="text-xs font-bold truncate">{theme.name}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pic-input" className="text-xs font-semibold text-slate-700">
                  Profile Picture URL (optional — defaults to your initial)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="pic-input"
                    value={pic}
                    onChange={(e) => setPic(e.target.value)}
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full px-3.5 py-2.5 bg-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 rounded-xl text-sm"
                  />
                  {pic && (
                    <button
                      type="button"
                      onClick={() => setPic("")}
                      className="cursor-pointer px-3.5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="desc-input" className="text-xs font-semibold text-slate-700">
                    Short Bio
                  </label>
                  <span className="text-xs text-slate-500">{desc.length} / 240</span>
                </div>
                <textarea
                  id="desc-input"
                  rows={3}
                  maxLength={240}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Tell visitors what you create, build, or share..."
                  className="w-full px-3.5 py-2.5 bg-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 rounded-xl text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!hasValidMinimum || isSubmitting}
                className="cursor-pointer w-full py-3.5 px-6 rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold text-base transition-all shadow-md"
              >
                {isSubmitting ? "Publishing your Bittree..." : "Create your Bittree"}
              </button>
            </section>
          </form>
        </div>

        {/* Right Column: Live Phone Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-3 items-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md text-slate-900 text-xs sm:text-sm font-bold border border-black/5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Phone Preview
          </span>

          <div className="w-full max-w-sm mx-auto rounded-[2.5rem] p-3 bg-slate-900 shadow-2xl border-4 border-slate-800">
            <div
              className={`rounded-[2rem] min-h-[540px] ${activeTheme.bgClass} ${activeTheme.textClass} p-6 flex flex-col items-center justify-between transition-all duration-300`}
            >
              <div className="w-full flex flex-col items-center text-center">
                <ProfileAvatar
                  src={pic}
                  handle={cleanHandle || "you"}
                  sizeClass="w-20 h-20"
                  ringClass={activeTheme.ringClass}
                />
                <h3 className="font-extrabold text-lg mt-3 break-all">
                  @{cleanHandle || "yourhandle"}
                </h3>
                <p className={`text-xs sm:text-sm mt-1.5 max-w-xs leading-relaxed ${activeTheme.subtextClass}`}>
                  {desc.trim() || "Your short bio appears right here for visitors."}
                </p>

                <div className="w-full flex flex-col gap-2.5 mt-6">
                  {(previewLinks.length > 0
                    ? previewLinks
                    : [
                        { linktext: "Your First Link", link: "#" },
                        { linktext: "Your Second Link", link: "#" },
                      ]
                  ).map((item, idx) => (
                    <a
                      key={idx}
                      href={item.link ? normalizePreviewUrl(item.link) : "#"}
                      target={item.link ? "_blank" : undefined}
                      rel={item.link ? "noopener noreferrer" : undefined}
                      onClick={(e) => {
                        if (!item.link) e.preventDefault()
                      }}
                      className={`w-full py-3 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-between ${activeTheme.cardClass}`}
                    >
                      <span className="truncate">{item.linktext || "Untitled Link"}</span>
                      <span aria-hidden="true" className="text-xs opacity-70 ml-2">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <span
                className={`mt-8 text-[11px] font-bold px-3.5 py-1.5 rounded-full border ${activeTheme.badgeClass}`}
              >
                Bittree • {activeTheme.name}
              </span>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer position="bottom-right" />
    </div>
  )
}

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#E9C0E9] min-h-screen flex items-center justify-center p-6">
          <div className="bg-white/90 rounded-3xl px-8 py-6 shadow-lg font-bold text-slate-900">
            Loading Bittree builder...
          </div>
        </div>
      }
    >
      <GenerateForm />
    </Suspense>
  )
}
