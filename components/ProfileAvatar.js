"use client"
import React, { useState } from "react"
import Image from "next/image"

export default function ProfileAvatar({ src, handle, sizeClass = "w-24 h-24", ringClass = "ring-white/40" }) {
  const [imgError, setImgError] = useState(false)
  const cleanSrc = typeof src === "string" ? src.trim() : ""
  const initial = (handle || "B").replace(/^@+/, "").charAt(0).toUpperCase() || "B"

  if (!cleanSrc || imgError) {
    return (
      <div
        aria-label={handle ? `@${handle} avatar` : "Profile avatar"}
        className={`${sizeClass} rounded-full bg-white/20 backdrop-blur-sm ring-4 ${ringClass} flex items-center justify-center text-2xl sm:text-3xl font-extrabold select-none shadow-lg`}
      >
        {initial}
      </div>
    )
  }

  return (
    <div className={`${sizeClass} relative rounded-full overflow-hidden ring-4 ${ringClass} shadow-lg bg-white/10 shrink-0`}>
      <Image
        src={cleanSrc}
        alt={handle ? `@${handle} profile picture` : "Profile picture"}
        fill
        unoptimized
        sizes="120px"
        className="object-cover"
        onError={() => setImgError(true)}
      />
    </div>
  )
}

