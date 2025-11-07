"use client"

import dynamic from "next/dynamic"

const SafezonesMap = dynamic(() => import("@/components/safezones-map"), {
  ssr: false,
  loading: () => <div className="h-96 grid place-items-center text-sm text-muted-foreground">Loading map…</div>,
})

export default function MapShell() {
  return <SafezonesMap />
}
