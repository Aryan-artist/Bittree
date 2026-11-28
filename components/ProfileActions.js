"use client"
import React, { useState } from "react"
import Link from "next/link"

export default function ProfileActions({ handle, badgeClass }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : ""
    if (!url) return

    if (navigator.share) {
      try {
        await navigator.share({
          title: `@${handle} | Bittree`,
          url,
        })
        return
      } catch {
        // User cancelled or share unsupported in this context; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={handleShare}
        className={`cursor-pointer px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${badgeClass}`}
      >
        {copied ? "✓ Link Copied" : "Share Profile"}
      </button>
      <Link
        href="/generate"
        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${badgeClass}`}
      >
        Create your Bittree
      </Link>
    </div>
  )
}

