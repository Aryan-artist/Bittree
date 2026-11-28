import { getDb } from "@/lib/mongodb"

export const dynamic = "force-dynamic"

export async function GET() {
  const timestamp = new Date().toISOString()

  if (!process.env.MONGODB_URI) {
    return Response.json(
      { ok: false, status: "degraded", database: "not_configured", timestamp },
      { status: 503 }
    )
  }

  try {
    const db = await getDb("Bit-tree")
    await db.command({ ping: 1 })
    return Response.json({ ok: true, status: "healthy", database: "connected", timestamp })
  } catch (error) {
    console.error("Healthcheck DB ping failed:", error)
    return Response.json(
      { ok: false, status: "unhealthy", database: "unreachable", timestamp },
      { status: 503 }
    )
  }
}
