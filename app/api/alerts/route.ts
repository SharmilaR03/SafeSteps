import { NextResponse } from "next/server"

type IncomingBody = {
  type: "live-location" | "geofence-enter" | "geofence-exit"
  email?: string
  phone?: string
  lat?: number
  lon?: number
  timestamp?: string
  zone?: { id?: string; name?: string }
  note?: string
  meta?: Record<string, any>
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as IncomingBody
    const { type, email, phone, lat, lon, timestamp, zone, note, meta } = body

    // Prefer Resend email if configured and email provided
    const apiKey = process.env.resend_api || process.env.RESEND_API_KEY
    const fromEmail = process.env.RESEND_FROM_EMAIL

    if (apiKey && fromEmail && email) {
      const { Resend } = await import("resend")
      const resend = new Resend(apiKey as string)

      const subject =
        type === "live-location"
          ? "SafeSteps: Live location update"
          : `SafeSteps: ${type === "geofence-exit" ? "Exit" : "Enter"}${zone?.name ? ` - ${zone.name}` : ""}`

      const lines = [
        `Type: ${type}`,
        lat != null && lon != null ? `Location: ${lat}, ${lon}` : null,
        timestamp ? `Time: ${timestamp}` : null,
        zone?.name ? `Zone: ${zone.name}` : null,
        note ? `Note: ${note}` : null,
        phone ? `Guardian phone (for SMS route): ${phone}` : null,
        meta ? `Meta: ${JSON.stringify(meta)}` : null,
      ].filter(Boolean)

      await resend.emails.send({
        from: fromEmail as string,
        to: email,
        subject,
        text: lines.join("\n"),
      })

      return NextResponse.json({ ok: true, provider: "resend" })
    }

    // Optional: forward to a webhook if configured
    if (process.env.WEBHOOK_URL) {
      try {
        const r = await fetch(process.env.WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        return NextResponse.json({ ok: true, provider: "webhook", status: r.status })
      } catch (e) {
        console.log("[SafeSteps] Alerts webhook forward failed:", (e as Error).message)
        // fall through to simulate
      }
    }

    // Simulate success if no provider configured
    console.log("[SafeSteps] Simulated alert (configure resend_api/RESEND_API_KEY + RESEND_FROM_EMAIL or WEBHOOK_URL):", body)
    return NextResponse.json({ ok: true, provider: "none", simulated: true })
  } catch (e) {
    console.log("[SafeSteps] Alerts route error:", (e as Error).message)
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 })
  }
}
