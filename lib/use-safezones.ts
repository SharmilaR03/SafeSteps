"use client"

import { v4 as uuid } from "uuid"

type SafeZone = {
  id: string
  name: string
  lat: number
  lon: number
  radiusKm: number
}

const KEY = "safesteps.safezones"

function read(): SafeZone[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw) as SafeZone[]
  } catch {
    return []
  }
}

function write(zones: SafeZone[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(zones))
}

export async function getAllSafeZones(): Promise<SafeZone[]> {
  return read()
}

export async function addSafeZone(
  input: Omit<SafeZone, "id"> | { name: string; lat: number; lon: number; radiusKm: number },
) {
  const zones = read()
  const newZone: SafeZone = { id: uuid(), ...input }
  zones.push(newZone)
  write(zones)
  return newZone
}

export async function removeSafeZone(id: string) {
  const zones = read().filter((z) => z.id !== id)
  write(zones)
  return true
}
