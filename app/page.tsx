"use client"
import dynamic from "next/dynamic"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ShareLiveLocation from "@/components/share-live-location"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, MapPin, Navigation, Clock, BookOpen, AlertTriangle } from "lucide-react"

const DarkModeToggle = dynamic(() => import("@/components/dark-mode-toggle"), {
  ssr: false,
  loading: () => <div className="h-9 w-9" />,
})

const SafezonesMap = dynamic(() => import("@/components/safezones-map"), {
  ssr: false,
  loading: () => <div className="h-96 grid place-items-center text-sm text-muted-foreground">Loading map…</div>,
})
const SafezoneForm = dynamic(() => import("@/components/safezone-form"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading form…</div>,
})
const EmergencySOS = dynamic(() => import("@/components/emergency-sos"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading emergency features…</div>,
})
const PanicMode = dynamic(() => import("@/components/panic-mode"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading panic mode…</div>,
})
const RouteTracking = dynamic(() => import("@/components/route-tracking"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading route tracking…</div>,
})
const SafetyCheckIn = dynamic(() => import("@/components/safety-checkin"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading check-in system…</div>,
})
const SafetyTips = dynamic(() => import("@/components/safety-tips"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading safety tips…</div>,
})
const MessagingSetup = dynamic(() => import("@/components/messaging-setup"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading messaging setup…</div>,
})
const MessagingGuide = dynamic(() => import("@/components/messaging-guide"), {
  ssr: false,
  loading: () => <div className="h-32 grid place-items-center text-sm text-muted-foreground">Loading messaging guide…</div>,
})

function WelcomePage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
      <div className="text-center space-y-6">
        <div className="relative w-32 h-32 mx-auto">
          <Image
            src="/safesteps-logo.svg"
            alt="SafeSteps Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <h1 className="text-4xl font-bold text-primary">SafeSteps</h1>
        <p className="text-lg text-muted-foreground">Live Safety & Location Sharing</p>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    </div>
  )
}

function MainPage() {
  // Theme override: 1 brand color + neutrals + 1 accent (max 5 total)
  // primary: teal-700, primary-foreground: cyan-50, secondary: slate-100, foreground: slate-900, accent: red-500
  return (
    <main
      className="min-h-dvh"
      style={{
        // Using token names from globals.css to adhere to the theme system
        ["--primary" as any]: "#0f766e",
        ["--primary-foreground" as any]: "#ecfeff",
        ["--secondary" as any]: "#f1f5f9",
        ["--foreground" as any]: "#0f172a",
        ["--accent" as any]: "#ef4444",
      }}
    >
      <header className="border-b">
        <div className="mx-auto max-w-7xl px-4 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-balance">SafeSteps</h1>
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground">Enhanced Safety</span>
            <DarkModeToggle />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <Tabs defaultValue="emergency" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="emergency" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">Emergency</span>
            </TabsTrigger>
            <TabsTrigger value="safezones" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Safe Zones</span>
            </TabsTrigger>
            <TabsTrigger value="tracking" className="flex items-center gap-2">
              <Navigation className="h-4 w-4" />
              <span className="hidden sm:inline">Tracking</span>
            </TabsTrigger>
            <TabsTrigger value="checkin" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Check-in</span>
            </TabsTrigger>
            <TabsTrigger value="tips" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Safety Tips</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="emergency" className="space-y-6">
            <MessagingGuide />
            <div className="grid gap-6 md:grid-cols-2">
              <EmergencySOS />
              <PanicMode />
            </div>
          </TabsContent>

          <TabsContent value="safezones" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-pretty">Add Safe Zone (Guardian-defined)</CardTitle>
                </CardHeader>
                <CardContent>
                  <SafezoneForm />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-pretty">Live Location & Safe Zones</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <SafezonesMap />
                </CardContent>
                <div className="p-4">
                  <ShareLiveLocation />
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tracking" className="space-y-6">
            <RouteTracking />
          </TabsContent>

          <TabsContent value="checkin" className="space-y-6">
            <SafetyCheckIn />
          </TabsContent>

          <TabsContent value="tips" className="space-y-6">
            <SafetyTips />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <MessagingSetup />
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Emergency Contacts</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Manage your emergency contacts in the Emergency tab. Add contacts that will be notified during emergencies.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>App Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Version:</span>
                      <span>2.0 Enhanced</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Features:</span>
                      <span>Emergency SOS, Panic Mode, Route Tracking, Safety Check-ins</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <footer className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-muted-foreground">
          <div className="text-center space-y-2">
            <p>
              Enhanced SafeSteps - Comprehensive women's safety app with emergency features, route tracking, and safety check-ins.
            </p>
            <p className="text-xs">
              Designed for awareness and safety — not a substitute for emergency services. If in danger, call local authorities.
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default function Page() {
  const [showWelcome, setShowWelcome] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (showWelcome) {
    return <WelcomePage />
  }

  return <MainPage />
}
