import Link from "next/link"

export default function NotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#254f1a] via-[#1c3b13] to-slate-950 text-white flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-8 text-center shadow-2xl">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#d2e823] text-[#1a3812] mb-4">
          Handle Available
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          This Bittree doesn&apos;t exist yet
        </h1>
        <p className="text-sm sm:text-base text-white/80 mt-3 leading-relaxed">
          The page you&apos;re looking for hasn&apos;t been claimed or created yet. You can claim this handle and launch your links in under a minute.
        </p>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/generate"
            className="bg-[#d2e823] hover:bg-[#ddf04a] text-[#1a3812] font-bold px-6 py-3 rounded-full transition-colors"
          >
            Claim a Handle
          </Link>
          <Link
            href="/"
            className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-full transition-colors"
          >
            Back Home
          </Link>
        </div>
      </div>
    </main>
  )
}

