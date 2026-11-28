import { getDb } from "@/lib/mongodb"

const RESERVED_HANDLES = new Set([
  "api",
  "generate",
  "login",
  "signup",
  "admin",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
])

const VALID_THEMES = new Set(["classic", "midnight", "sunset", "emerald"])

export function normalizeHandle(raw = "") {
  return String(raw).trim().replace(/^@+/, "").toLowerCase()
}

export function normalizeExternalUrl(raw = "") {
  const trimmed = String(raw).trim()
  if (!trimmed) return ""
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null
    }
    return parsed.toString()
  } catch {
    return null
  }
}

function normalizeAvatarUrl(raw = "") {
  const trimmed = String(raw).trim()
  if (!trimmed) return ""
  if (trimmed.startsWith("/")) return trimmed
  return normalizeExternalUrl(trimmed)
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const rawHandle = searchParams.get("handle")
    const handle = normalizeHandle(rawHandle || "")

    if (!handle) {
      return Response.json(
        { success: false, error: true, message: "Handle query parameter is required." },
        { status: 400 }
      )
    }

    const db = await getDb("Bit-tree")
    const collection = db.collection("links")
    const doc = await collection.findOne({ handle }, { projection: { _id: 0, handle: 1 } })

    return Response.json({
      success: true,
      exists: Boolean(doc),
      available: !doc && !RESERVED_HANDLES.has(handle),
      handle,
    })
  } catch (error) {
    console.error("GET /api/add error:", error)
    return Response.json(
      { success: false, error: true, message: "Unable to check handle right now." },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return Response.json(
      { success: false, error: true, message: "Invalid JSON request body." },
      { status: 400 }
    )
  }

  const handle = normalizeHandle(body?.handle)
  if (!/^[a-z0-9_-]{2,30}$/.test(handle)) {
    return Response.json(
      {
        success: false,
        error: true,
        message: "Handle must be 2–30 characters using letters, numbers, hyphens, or underscores.",
      },
      { status: 400 }
    )
  }

  if (RESERVED_HANDLES.has(handle)) {
    return Response.json(
      { success: false, error: true, message: "That handle is reserved. Please choose another." },
      { status: 400 }
    )
  }

  const rawLinks = Array.isArray(body?.links) ? body.links : []
  const sanitizedLinks = []
  for (const item of rawLinks.slice(0, 25)) {
    const linktext = String(item?.linktext || "").trim()
    const rawUrl = String(item?.link || "").trim()
    if (!linktext && !rawUrl) continue
    if (!linktext || !rawUrl) {
      return Response.json(
        { success: false, error: true, message: "Each link needs both a title and a URL." },
        { status: 400 }
      )
    }
    const normalizedUrl = normalizeExternalUrl(rawUrl)
    if (!normalizedUrl) {
      return Response.json(
        { success: false, error: true, message: `Invalid URL for "${linktext}".` },
        { status: 400 }
      )
    }
    sanitizedLinks.push({ linktext: linktext.slice(0, 80), link: normalizedUrl })
  }

  if (sanitizedLinks.length === 0) {
    return Response.json(
      { success: false, error: true, message: "Please add at least one valid link." },
      { status: 400 }
    )
  }

  const pic = normalizeAvatarUrl(body?.pic || "")
  if (pic === null) {
    return Response.json(
      { success: false, error: true, message: "Profile picture must be a valid http(s) URL." },
      { status: 400 }
    )
  }

  const desc = String(body?.desc || "").trim().slice(0, 240)
  const theme = VALID_THEMES.has(body?.theme) ? body.theme : "classic"

  try {
    const db = await getDb("Bit-tree")
    const collection = db.collection("links")

    const doc = await collection.findOne({ handle })
    if (doc) {
      return Response.json(
        { success: false, error: true, message: "This Bittree handle is already claimed!" },
        { status: 409 }
      )
    }

    const result = await collection.insertOne({
      handle,
      links: sanitizedLinks,
      pic,
      desc,
      theme,
      createdAt: new Date(),
    })

    return Response.json(
      {
        success: true,
        error: false,
        message: "Your Bittree has been generated!",
        handle,
        result,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/add error:", error)
    return Response.json(
      { success: false, error: true, message: "Server error while saving your Bittree. Please try again." },
      { status: 500 }
    )
  }
}
