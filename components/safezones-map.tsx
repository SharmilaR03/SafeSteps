"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { distanceMeters } from "@/lib/geoutils"

type SafeZone = {
  id: string
  name: string
  lat: number
  lng: number
  radius: number // meters
  guardianName?: string
  guardianContact?: string
}

const STORAGE_KEY = "safesteps:zones"

function readZones(): SafeZone[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SafeZone[]) : []
  } catch {
    return []
  }
}

// Build an OpenStreetMap embed URL centered at lat/lng with a marker
function buildOsmEmbedUrl(lat: number, lng: number, zoom = 15) {
  // Small bounding box around the current position for the embed
  const latDelta = 0.02
  const lonDelta = 0.02
  const minLat = lat - latDelta
  const maxLat = lat + latDelta
  const minLon = lng - lonDelta
  const maxLon = lng + lonDelta

  const bbox = `${minLon},${minLat},${maxLon},${maxLat}`
  // OSM embed requires the export/embed endpoint
  return `https://www.openstreetmap.org/export/embed.html?layer=mapnik&marker=${lat},${lng}&bbox=${bbox}#map=${zoom}/${lat}/${lng}`
}

export default function SafezonesMap() {
  const [mounted, setMounted] = useState(false)
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null)
  const [status, setStatus] = useState<"inside" | "outside" | "unknown">("unknown")
  const [nearest, setNearest] = useState<{ name: string; distance: number } | null>(null)
  const [zoom, setZoom] = useState(15)
  const reloadKeyRef = useRef(0)
  const prevInsideRef = useRef<Map<string, boolean>>(new Map())
  const lastAlertRef = useRef<Map<string, { enter?: number; exit?: number }>>(new Map())
  const initialSettledRef = useRef(false)
  const ALERT_COOLDOWN_MS = 5 * 60 * 1000 // 5 minutes

  useEffect(() => {
    setMounted(true)
    console.log("[SafeSteps] SafezonesMap mounted (OSM iframe)")
  }, [])

  const { data: zones } = useSWR<SafeZone[]>(STORAGE_KEY, async () => readZones())

  // Start live location tracking
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      console.log("[SafeSteps] geolocation not available")
      return
    }
    const watchId = navigator.geolocation.watchPosition(
      (p) => {
        const lat = p.coords.latitude
        const lng = p.coords.longitude
        setPos({ lat, lng })
        console.log("[SafeSteps] position update:", { lat, lng })
      },
      (err) => {
        console.log("[SafeSteps] geolocation error:", err?.message || err)
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 },
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  // Compute geofence status
  useEffect(() => {
    if (!pos) {
      setStatus("unknown")
      setNearest(null)
      return
    }
    if (!zones || zones.length === 0) {
      setStatus("unknown")
      setNearest(null)
      return
    }

    let inside = false
    let nearestDist = Number.POSITIVE_INFINITY
    let nearestName = ""
    const nextInside = new Map<string, boolean>()
    const now = Date.now()

    for (const z of zones) {
      const d = distanceMeters(pos.lat, pos.lng, z.lat, z.lng)
      if (d < nearestDist) {
        nearestDist = d
        nearestName = z.name
      }
      const isInside = d <= z.radius
      if (isInside) inside = true
      nextInside.set(z.id, isInside)
    }

    setNearest({ name: nearestName, distance: Math.round(nearestDist) })
    setStatus(inside ? "inside" : "outside")

    // On first settle, initialize state without emitting alerts
    if (!initialSettledRef.current) {
      prevInsideRef.current = nextInside
      initialSettledRef.current = true
      return
    }
    // Detect transitions and send alerts with cooldown
    ;(async () => {
      for (const z of zones) {
        const wasInside = prevInsideRef.current.get(z.id) ?? false
        const isInside = nextInside.get(z.id) ?? false
        if (wasInside !== isInside && z.guardianContact) {
          const event: "enter" | "exit" = isInside ? "enter" : "exit"
          const times = lastAlertRef.current.get(z.id) || {}
          const lastAt = times[event] || 0
          if (now - lastAt >= ALERT_COOLDOWN_MS) {
            await sendGuardianAlert(event, z, pos)
            lastAlertRef.current.set(z.id, { ...times, [event]: now })
          } else {
            console.log("[SafeSteps] alert cooled down:", {
              zone: z.name,
              event,
              msRemaining: ALERT_COOLDOWN_MS - (now - lastAt),
            })
          }
        }
      }
      // Update previous map after processing
      prevInsideRef.current = nextInside
    })()
  }, [pos, zones])

  const embedSrc = useMemo(() => {
    if (!pos) {
      // Default center (Atlantic) until we get a position
      return buildOsmEmbedUrl(20.0, 0.0, zoom)
    }
    return buildOsmEmbedUrl(pos.lat, pos.lng, zoom)
  }, [pos, zoom, reloadKeyRef.current])

  if (!mounted) {
    return <div className="h-96 grid place-items-center text-sm text-muted-foreground">Initializing map…</div>
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <Badge
            className={
              status === "inside"
                ? "bg-primary text-primary-foreground"
                : status === "outside"
                  ? "bg-accent text-white"
                  : "bg-secondary text-foreground"
            }
          >
            {status === "inside" ? "Inside Safe Zone" : status === "outside" ? "Outside Zones" : "Locating..."}
          </Badge>
          {nearest && (
            <span className="text-sm text-muted-foreground">
              Nearest: {nearest.name} · {nearest.distance}m
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setZoom((z) => Math.min(19, z + 1))
            }}
          >
            Zoom in
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setZoom((z) => Math.max(3, z - 1))
            }}
          >
            Zoom out
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              // Force reload of iframe by bumping a key and recomputing src
              reloadKeyRef.current++
              setPos((prev) => (prev ? { ...prev } : prev))
              console.log("[SafeSteps] recenter requested")
            }}
          >
            Recenter
          </Button>
        </div>
      </div>

      <div className="h-96">
        {/* OSM dependency-free embed; avoids Leaflet/react-leaflet MIME-type issues */}
        <iframe
          key={reloadKeyRef.current}
          title="SafeSteps Live Map"
          src={embedSrc}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* Optional: list zones with distances for clarity */}
      <div className="px-4 py-3 text-sm text-muted-foreground">
        {(zones ?? []).length === 0 ? (
          <div>No safe zones yet. Add one to begin tracking.</div>
        ) : pos ? (
          <ul className="grid gap-1">
            {(zones ?? []).map((z) => {
              const d = Math.round(distanceMeters(pos.lat, pos.lng, z.lat, z.lng))
              const inside = d <= z.radius
              return (
                <li key={z.id} className="flex items-center justify-between">
                  <span className="text-foreground">
                    {z.name} · {d}m away
                  </span>
                  <span className={inside ? "text-primary" : "text-muted-foreground"}>
                    {inside ? "inside radius" : `outside (> ${z.radius}m)`}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <div>Waiting for your location…</div>
        )}
      </div>
    </div>
  )
}

async function sendGuardianAlert(event: "enter" | "exit", zone: SafeZone, user: { lat: number; lng: number } | null) {
  if (!zone.guardianContact) return
  try {
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event,
        user: user ? { lat: user.lat, lon: user.lng } : null,
        zone: { id: zone.id, name: zone.name, lat: zone.lat, lon: zone.lng, radiusKm: zone.radius / 1000 },
        guardian: { contact: zone.guardianContact, name: zone.guardianName },
      }),
    })
    const data = await res.json().catch(() => ({}))
    console.log("[SafeSteps] alert sent:", { event, zone: zone.name, ok: res.ok, via: data?.via, status: res.status })
  } catch (err) {
    console.log("[SafeSteps] alert failed:", (err as any)?.message || err)
  }
}
