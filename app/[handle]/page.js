import { getDb } from "@/lib/mongodb"
import { notFound } from "next/navigation"
import { getTheme } from "@/lib/themes"
import ProfileAvatar from "@/components/ProfileAvatar"
import ProfileActions from "@/components/ProfileActions"

export const dynamic = "force-dynamic"

function safeExternalUrl(raw = "") {
  const trimmed = String(raw).trim()
  if (!trimmed) return "#"
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString()
    }
    return "#"
  } catch {
    return "#"
  }
}

export async function generateMetadata({ params }) {
  const { handle } = await params
  const cleanHandle = decodeURIComponent(handle).trim().replace(/^@+/, "")
  return {
    title: `@${cleanHandle} | Bittree`,
    description: `Explore all links shared by @${cleanHandle} on Bittree.`,
  }
}

export default async function Page({ params }) {
  const { handle } = await params
  const decoded = decodeURIComponent(handle).trim().replace(/^@+/, "")
  const normalized = decoded.toLowerCase()

  const db = await getDb("Bit-tree")
  const collection = db.collection("links")

  const item =
    (await collection.findOne({ handle: normalized })) ||
    (normalized !== decoded ? await collection.findOne({ handle: decoded }) : null)

  if (!item) {
    return notFound()
  }

  const theme = getTheme(item.theme)
  const links = Array.isArray(item.links) ? item.links : []

  return (
    <main
      className={`min-h-screen ${theme.bgClass} ${theme.textClass} flex flex-col items-center justify-between px-4 sm:px-6 py-10 sm:py-14`}
    >
      <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
        <ProfileAvatar
          src={item.pic}
          handle={item.handle}
          sizeClass="w-24 h-24 sm:w-28 sm:h-28"
          ringClass={theme.ringClass}
        />

        <h1 className="font-extrabold text-xl sm:text-2xl mt-4 tracking-tight break-all">
          @{item.handle}
        </h1>

        {item.desc && (
          <p className={`mt-2 text-sm sm:text-base max-w-sm leading-relaxed ${theme.subtextClass}`}>
            {item.desc}
          </p>
        )}

        <div className="w-full flex flex-col gap-3 mt-7">
          {links.map((linkItem, index) => {
            const href = safeExternalUrl(linkItem.link)
            return (
              <a
                key={index}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-3.5 sm:py-4 px-5 rounded-2xl shadow-lg font-semibold text-sm sm:text-base transition-all duration-200 flex items-center justify-between gap-3 ${theme.cardClass}`}
              >
                <span className="truncate text-center flex-1">{linkItem.linktext}</span>
                <span aria-hidden="true" className="text-xs opacity-65 shrink-0">
                  ↗
                </span>
              </a>
            )
          })}
        </div>

        <ProfileActions handle={item.handle} badgeClass={theme.badgeClass} />
      </div>

      <footer className="mt-10 text-xs opacity-75 font-medium">
        Powered by Bittree
      </footer>
    </main>
  )
}
