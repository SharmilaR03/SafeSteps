"use client"

import { useState } from "react"
import useSWR from "swr"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { CardDescription } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

type SafeZone = {
  id: string
  name: string
  lat: number
  lng: number
  radius: number // meters
  guardianName?: string
  guardianContact?: string // phone/email
  address?: {
    street: string
    city: string
    pincode?: string
    country?: string
    displayName?: string
  }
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

function writeZones(zones: SafeZone[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(zones))
}

export default function SafezoneForm() {
  const { toast } = useToast()
  const { data: zones, mutate } = useSWR<SafeZone[]>(STORAGE_KEY, async () => readZones())

  const [name, setName] = useState("")
  const [street, setStreet] = useState("")
  const [city, setCity] = useState("")
  const [pincode, setPincode] = useState("")
  const [country, setCountry] = useState("India")
  const [radius, setRadius] = useState<number | "">(300) // default 300m
  const [guardianName, setGuardianName] = useState("")
  const [guardianContact, setGuardianContact] = useState("")

  async function addZone() {
    if (!name.trim() || !street.trim() || !city.trim() || radius === "" || Number.isNaN(Number(radius))) {
      toast({ title: "Missing or invalid fields", description: "Please complete name, address and radius correctly." })
      return
    }

    try {
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ street, city, pincode: pincode || undefined, country: country || undefined }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}) as any)
        throw new Error(err?.error || "Failed to geocode address")
      }
      const geo: { lat: number; lon: number; displayName?: string } = await res.json()

      const newZone: SafeZone = {
        id: crypto.randomUUID(),
        name: name.trim(),
        lat: Number(geo.lat),
        lng: Number((geo as any).lon),
        radius: Number(radius),
        guardianName: guardianName.trim() || undefined,
        guardianContact: guardianContact.trim() || undefined,
        address: {
          street: street.trim(),
          city: city.trim(),
          pincode: pincode.trim() || undefined,
          country: country.trim() || undefined,
          displayName: geo.displayName,
        },
      }

      const next = [...(zones ?? []), newZone]
      writeZones(next)
      mutate(next, false)

      toast({
        title: "Safe Zone added",
        description: `"${newZone.name}" at ${newZone.address?.displayName ?? `${street}, ${city}`}`,
      })
      setName("")
      setStreet("")
      setCity("")
      setPincode("")
      setCountry("India")
      setRadius(300)
      setGuardianName("")
      setGuardianContact("")
    } catch (e: any) {
      toast({ title: "Geocoding failed", description: e?.message ?? "Please try again or refine the address." })
    }
  }

  function removeZone(id: string) {
    const next = (zones ?? []).filter((z) => z.id !== id)
    writeZones(next)
    mutate(next, false)
    toast({ title: "Safe Zone removed" })
  }

  return (
    <div className="space-y-4">
      <CardDescription className="text-sm">
        Define a safe area by address and a guardian contact. Your live status updates as you move.
      </CardDescription>

      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="name">Zone name</Label>
          <Input id="name" placeholder="Home, Office, Campus" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="street">Street</Label>
          <Input id="street" placeholder="123 Park Street" value={street} onChange={(e) => setStreet(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="city">City</Label>
            <Input id="city" placeholder="Mumbai" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pincode">Pincode</Label>
            <Input id="pincode" placeholder="400001" value={pincode} onChange={(e) => setPincode(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="country">Country</Label>
          <Input id="country" placeholder="India" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="radius">Radius (meters)</Label>
          <Input
            id="radius"
            type="number"
            inputMode="numeric"
            value={radius}
            onChange={(e) => setRadius(e.target.value === "" ? "" : Number(e.target.value))}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="gname">Guardian name</Label>
            <Input
              id="gname"
              placeholder="e.g., Mom"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="gcontact">Guardian contact</Label>
            <Input
              id="gcontact"
              placeholder="Phone or Email"
              value={guardianContact}
              onChange={(e) => setGuardianContact(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={addZone} className="bg-primary text-primary-foreground hover:opacity-90">
            Save Safe Zone
          </Button>
        </div>
      </div>

      <div className="pt-2">
        <Label className="text-sm">Saved zones</Label>
        <ul className="mt-2 divide-y rounded-md border">
          {(zones ?? []).length === 0 ? (
            <li className="p-3 text-sm text-muted-foreground">No zones yet. Add one above.</li>
          ) : (
            (zones ?? []).map((z) => (
              <li key={z.id} className="flex items-center justify-between p-3">
                <div className="text-sm">
                  <div className="font-medium">{z.name}</div>
                  {z.address?.displayName ? (
                    <div className="text-xs text-muted-foreground">{z.address.displayName}</div>
                  ) : (
                    <div className="text-xs text-muted-foreground">
                      {[z.address?.street, z.address?.city, z.address?.pincode, z.address?.country]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground">{`${z.lat}, ${z.lng} · ${z.radius}m`}</div>
                  {z.guardianContact && (
                    <div className="text-xs text-muted-foreground">{`Guardian: ${z.guardianName ?? "N/A"} · ${z.guardianContact}`}</div>
                  )}
                </div>
                <Button variant="destructive" onClick={() => removeZone(z.id)}>
                  Remove
                </Button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
