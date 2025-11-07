"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  MapPin, 
  Clock, 
  Navigation, 
  Share2, 
  CheckCircle, 
  AlertCircle,
  Car,
  User,
  Train,
  Bus
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Route = {
  id: string
  from: string
  to: string
  transportMode: 'walking' | 'driving' | 'public' | 'other'
  estimatedDuration: number // minutes
  startTime: string
  expectedArrival: string
  status: 'planned' | 'in-progress' | 'completed' | 'delayed'
  sharedWith: string[]
}

const ROUTES_KEY = "safesteps:routes"

function readRoutes(): Route[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(ROUTES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeRoutes(routes: Route[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(ROUTES_KEY, JSON.stringify(routes))
}

export default function RouteTracking() {
  const { toast } = useToast()
  const [routes, setRoutes] = useState<Route[]>(readRoutes())
  const [isCreating, setIsCreating] = useState(false)
  const [newRoute, setNewRoute] = useState({
    from: "",
    to: "",
    transportMode: "walking" as const,
    estimatedDuration: "",
    guardianEmail: ""
  })

  const transportModes = [
    { value: "walking", label: "Walking", icon: <User className="h-4 w-4" /> },
    { value: "driving", label: "Driving", icon: <Car className="h-4 w-4" /> },
    { value: "public", label: "Public Transport", icon: <Bus className="h-4 w-4" /> },
    { value: "other", label: "Other", icon: <Train className="h-4 w-4" /> }
  ]

  const getStatusColor = (status: Route['status']) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in-progress': return 'bg-green-100 text-green-800 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'delayed': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTransportIcon = (mode: string) => {
    const transport = transportModes.find(t => t.value === mode)
    return transport?.icon || <Navigation className="h-4 w-4" />
  }

  const createRoute = () => {
    if (!newRoute.from.trim() || !newRoute.to.trim() || !newRoute.estimatedDuration) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      })
      return
    }

    const duration = parseInt(newRoute.estimatedDuration)
    if (isNaN(duration) || duration <= 0) {
      toast({
        title: "Invalid duration",
        description: "Please enter a valid duration in minutes.",
        variant: "destructive"
      })
      return
    }

    const now = new Date()
    const arrivalTime = new Date(now.getTime() + duration * 60000)

    const route: Route = {
      id: crypto.randomUUID(),
      from: newRoute.from.trim(),
      to: newRoute.to.trim(),
      transportMode: newRoute.transportMode,
      estimatedDuration: duration,
      startTime: now.toISOString(),
      expectedArrival: arrivalTime.toISOString(),
      status: 'planned',
      sharedWith: newRoute.guardianEmail ? [newRoute.guardianEmail] : []
    }

    const updatedRoutes = [...routes, route]
    setRoutes(updatedRoutes)
    writeRoutes(updatedRoutes)

    // Send route to guardian if email provided
    if (newRoute.guardianEmail) {
      sendRouteToGuardian(route)
    }

    toast({
      title: "Route created",
      description: `Route from ${route.from} to ${route.to} has been created.`,
    })

    setNewRoute({
      from: "",
      to: "",
      transportMode: "walking",
      estimatedDuration: "",
      guardianEmail: ""
    })
    setIsCreating(false)
  }

  const sendRouteToGuardian = async (route: Route) => {
    const routeMessage = `📍 Route Update from SafeSteps

I'm traveling from ${route.from} to ${route.to}.

🚗 Transport: ${transportModes.find(t => t.value === route.transportMode)?.label}
⏰ Expected arrival: ${new Date(route.expectedArrival).toLocaleString()}
📱 Duration: ${route.estimatedDuration} minutes

I'll update you when I arrive safely.

Track my location: https://maps.google.com/?q=${route.from}`

    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "route-sharing",
          email: route.sharedWith[0],
          message: routeMessage,
          route: route,
          timestamp: new Date().toISOString(),
        }),
      })

      toast({
        title: "Route shared",
        description: "Route information has been sent to your guardian.",
      })
    } catch (error) {
      console.log("[SafeSteps] Route sharing failed:", error)
    }
  }

  const startRoute = (routeId: string) => {
    const updatedRoutes = routes.map(route => 
      route.id === routeId 
        ? { ...route, status: 'in-progress' as const }
        : route
    )
    setRoutes(updatedRoutes)
    writeRoutes(updatedRoutes)
    toast({
      title: "Route started",
      description: "You're now tracking this route.",
    })
  }

  const completeRoute = (routeId: string) => {
    const updatedRoutes = routes.map(route => 
      route.id === routeId 
        ? { ...route, status: 'completed' as const }
        : route
    )
    setRoutes(updatedRoutes)
    writeRoutes(updatedRoutes)
    toast({
      title: "Route completed",
      description: "Route has been marked as completed.",
    })
  }

  const deleteRoute = (routeId: string) => {
    const updatedRoutes = routes.filter(route => route.id !== routeId)
    setRoutes(updatedRoutes)
    writeRoutes(updatedRoutes)
    toast({
      title: "Route deleted",
      description: "Route has been removed.",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Navigation className="h-5 w-5" />
          Route Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isCreating ? (
          <Button onClick={() => setIsCreating(true)} className="w-full">
            <MapPin className="h-4 w-4 mr-2" />
            Plan New Route
          </Button>
        ) : (
          <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="from">From</Label>
                <Input
                  id="from"
                  placeholder="Starting location"
                  value={newRoute.from}
                  onChange={(e) => setNewRoute({ ...newRoute, from: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="to">To</Label>
                <Input
                  id="to"
                  placeholder="Destination"
                  value={newRoute.to}
                  onChange={(e) => setNewRoute({ ...newRoute, to: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="transport">Transport Mode</Label>
                <div className="grid grid-cols-2 gap-2">
                  {transportModes.map((mode) => (
                    <Button
                      key={mode.value}
                      variant={newRoute.transportMode === mode.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setNewRoute({ ...newRoute, transportMode: mode.value as any })}
                      className="justify-start"
                    >
                      {mode.icon}
                      <span className="ml-2">{mode.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="duration">Estimated Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="30"
                  value={newRoute.estimatedDuration}
                  onChange={(e) => setNewRoute({ ...newRoute, estimatedDuration: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="guardian">Guardian Email (optional)</Label>
                <Input
                  id="guardian"
                  type="email"
                  placeholder="guardian@example.com"
                  value={newRoute.guardianEmail}
                  onChange={(e) => setNewRoute({ ...newRoute, guardianEmail: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={createRoute} className="flex-1">
                Create Route
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Routes List */}
        <div className="space-y-3">
          <h4 className="font-medium">Your Routes</h4>
          {routes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No routes planned yet. Create a route to start tracking your journey.
            </p>
          ) : (
            routes.map((route) => (
              <div key={route.id} className="p-4 border rounded-lg bg-white">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="font-medium">{route.from} → {route.to}</span>
                      <Badge variant="outline" className={getStatusColor(route.status)}>
                        {route.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        {getTransportIcon(route.transportMode)}
                        <span>{transportModes.find(t => t.value === route.transportMode)?.label}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{route.estimatedDuration} min</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Navigation className="h-4 w-4" />
                        <span>ETA: {new Date(route.expectedArrival).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    {route.sharedWith.length > 0 && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Share2 className="h-3 w-3" />
                        <span>Shared with {route.sharedWith.length} contact(s)</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {route.status === 'planned' && (
                      <Button size="sm" onClick={() => startRoute(route.id)}>
                        Start
                      </Button>
                    )}
                    {route.status === 'in-progress' && (
                      <Button size="sm" onClick={() => completeRoute(route.id)}>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Complete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteRoute(route.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Safety Tips */}
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800">Route Safety Tips:</p>
              <ul className="text-blue-700 mt-1 space-y-1">
                <li>• Share your route with trusted contacts before traveling</li>
                <li>• Update your ETA if your plans change</li>
                <li>• Mark your route as completed when you arrive safely</li>
                <li>• Use well-lit, populated routes when possible</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
