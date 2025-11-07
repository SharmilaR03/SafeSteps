import { NextResponse } from "next/server"

type GeocodeBody = {
  street: string
  city: string
  pincode?: string
  country?: string
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GeocodeBody
    const { street, city, pincode, country } = body || {}

    if (!street || !city) {
      return NextResponse.json({ error: "street and city are required" }, { status: 400 })
    }

    const qParts = [street, city, pincode, country].filter(Boolean)
    const q = encodeURIComponent(qParts.join(", "))
    const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&addressdetails=1&limit=1`

    const res = await fetch(url, {
      headers: {
        // Nominatim requires a descriptive UA
        "User-Agent": "SafeSteps/1.0 (https://safesteps.app/)",
        Accept: "application/json",
      },
    })

    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json({ error: "Geocoding provider error", details: text }, { status: 502 })
    }

    const data = (await res.json()) as Array<{
      lat: string
      lon: string
      display_name: string
    }>

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "No results found for the provided address" }, { status: 404 })
    }

    const top = data[0]
    const lat = Number.parseFloat(top.lat)
    const lon = Number.parseFloat(top.lon)

    return NextResponse.json({
      lat,
      lon,
      displayName: top.display_name,
    })
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to geocode address", details: err?.message }, { status: 500 })
  }
}
