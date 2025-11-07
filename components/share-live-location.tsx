"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ShareResponse = {
  ok: boolean
  simulated?: boolean
  provider?: "resend" | "webhook" | "none"
  error?: string
}

export default function ShareLiveLocation() {
  const [email, setEmail] = React.useState<string>("")
  const [phone, setPhone] = React.useState<string>("") // reserved for future SMS support
  const [sharing, setSharing] = React.useState(false)
  const [status, setStatus] = React.useState<string>("Not sharing")
  const [error, setError] = React.useState<string | null>(null)
  const watchIdRef = React.useRef<number | null>(null)
  const lastSentRef = React.useRef<number>(0)
  const [lastPos, setLastPos] = React.useState<{ lat: number; lon: number } | null>(null)

  const buildTelHref = React.useCallback((raw: string) => {
    const trimmed = (raw || "").trim()
    if (!trimmed) return ""
    // Keep leading + and digits only
    const cleaned = trimmed
      .replace(/\s+/g, "")
      .replace(/(?!^)[^0-9]/g, "")
    // If original started with +, re-add it
    const tel = trimmed.startsWith("+") ? `+${cleaned.replace(/^\+/, "")}` : cleaned
    return tel ? `tel:${tel}` : ""
  }, [])

  const buildMailtoHref = React.useCallback((to: string, subject: string, body: string) => {
    const addr = (to || "").trim()
    if (!addr) return ""
    const q = new URLSearchParams({ subject, body })
    return `mailto:${addr}?${q.toString()}`
  }, [])

  const buildSmsHref = React.useCallback((rawPhone: string, body: string) => {
    const phoneHref = buildTelHref(rawPhone)
    if (!phoneHref) return ""
    const number = phoneHref.replace(/^tel:/, "")
    // sms: URI; note some platforms use &body instead of ?body, ?body works widely
    const q = new URLSearchParams({ body })
    return `sms:${number}?${q.toString()}`
  }, [buildTelHref])

  // load persisted guardian contact
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("safesteps:guardian")
      if (raw) {
        const parsed = JSON.parse(raw) as { email?: string; phone?: string }
        if (parsed.email) setEmail(parsed.email)
        if (parsed.phone) setPhone(parsed.phone)
      }
    } catch {
      // ignore
    }
  }, [])

  // persist guardian contact
  React.useEffect(() => {
    try {
      localStorage.setItem("safesteps:guardian", JSON.stringify({ email, phone }))
    } catch {
      // ignore
    }
  }, [email, phone])

  const stopSharing = React.useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    setSharing(false)
    setStatus("Not sharing")
  }, [])

  const sendLocation = React.useCallback(
    async (lat: number, lon: number) => {
      try {
        const now = Date.now()
        // throttle to once every 30 seconds
        if (now - lastSentRef.current < 30_000) return
        lastSentRef.current = now

        setStatus("Sending location...")
        const res = await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "live-location",
            email: email?.trim() || undefined,
            phone: phone?.trim() || undefined,
            lat,
            lon,
            timestamp: new Date().toISOString(),
          }),
        })

        const data = (await res.json()) as ShareResponse
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Failed to send location")
        }
        setStatus(
          `Shared at ${new Date().toLocaleTimeString()} ${
            data.provider ? `(via ${data.provider}${data.simulated ? " simulated" : ""})` : ""
          }`,
        )
      } catch (e: any) {
        setError(e?.message || "Failed to send location")
        setStatus("Error sharing")
      }
    },
    [email, phone],
  )

  const startSharing = React.useCallback(async () => {
    setError(null)
    if (!email && !phone) {
      setError("Enter a guardian email or phone to share your location.")
      return
    }
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported in this browser.")
      return
    }
    setSharing(true)
    setStatus("Starting...")
    try {
      // Send one immediate location fix so the first update goes out right away
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords
          setStatus(`Location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
          setLastPos({ lat: latitude, lon: longitude })
          void sendLocation(latitude, longitude)
        },
        (err) => {
          // If immediate fix fails, we still proceed with watch below
          console.log("[SafeSteps] immediate geolocation error:", err?.message || err)
        },
        {
          enableHighAccuracy: true,
          timeout: 10_000,
          maximumAge: 0,
        },
      )

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords
          setStatus(`Location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
          setLastPos({ lat: latitude, lon: longitude })
          // fire and forget; throttled inside sendLocation
          void sendLocation(latitude, longitude)
        },
        (err) => {
          setError(err.message || "Unable to get location")
          stopSharing()
        },
        {
          enableHighAccuracy: true,
          timeout: 15_000,
          maximumAge: 5_000,
        },
      )
      setStatus("Sharing live location...")
    } catch (e: any) {
      setError(e?.message || "Failed to start sharing")
      stopSharing()
    }
  }, [email, phone, sendLocation, stopSharing])

  React.useEffect(() => {
    return () => {
      // cleanup on unmount
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  return (
    <section className="rounded-lg border p-4 md:p-6">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="guardian-email">Guardian Email</Label>
            <Input
              id="guardian-email"
              type="email"
              inputMode="email"
              placeholder="guardian@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-xs opacity-70">{"Email is used via Resend to receive live updates."}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="guardian-phone">Guardian Phone (SMS)</Label>
            <Input
              id="guardian-phone"
              type="tel"
              inputMode="tel"
              placeholder="+1 555 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <p className="text-xs opacity-70">{"Optional. Requires SMS provider on the backend."}</p>
          </div>
          <div className="flex items-end">
            {sharing ? (
              <Button variant="destructive" className="w-full" onClick={stopSharing}>
                Stop sharing
              </Button>
            ) : (
              <Button className="w-full" onClick={startSharing}>
                Share live location
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              const href = buildTelHref(phone)
              if (!href) {
                setError("Enter a valid guardian phone number to call.")
                return
              }
              // Initiate call on supported devices
              window.location.href = href
            }}
            disabled={!buildTelHref(phone)}
          >
            Call guardian
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const pos = lastPos
              const link = pos ? `https://maps.google.com/?q=${pos.lat},${pos.lon}` : undefined
              const body = `Live location update${link ? `: ${link}` : "."}`
              const href = buildSmsHref(phone, body)
              if (!href) {
                setError("Enter a valid guardian phone number to text.")
                return
              }
              window.location.href = href
            }}
            disabled={!buildTelHref(phone)}
          >
            Text guardian
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const pos = lastPos
              const link = pos ? `https://maps.google.com/?q=${pos.lat},${pos.lon}` : undefined
              const subject = "SafeSteps: Live location"
              const body = `Live location update${link ? `: ${link}` : "."}`
              const href = buildMailtoHref(email, subject, body)
              if (!href) {
                setError("Enter a guardian email to send.")
                return
              }
              window.location.href = href
            }}
            disabled={!email.trim()}
          >
            Email guardian
          </Button>
          <p className="text-xs opacity-70">Uses your device's apps (no API key required).</p>
        </div>

        <div className="text-sm">
          <span className="font-medium">Status: </span>
          <span>{status}</span>
          {error ? <div className="text-red-600 mt-1">{error}</div> : null}
        </div>
      </div>
    </section>
  )
}
