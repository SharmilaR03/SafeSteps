"use client"

import React, { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Bell, 
  BellOff,
  MessageSquare,
  Phone,
  MapPin
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type CheckInSettings = {
  enabled: boolean
  interval: number // minutes
  guardianEmail: string
  guardianPhone: string
  autoAlert: boolean
  lastCheckIn: string | null
  nextCheckIn: string | null
}

const CHECKIN_SETTINGS_KEY = "safesteps:checkin-settings"

function readCheckInSettings(): CheckInSettings {
  if (typeof window === "undefined") return {
    enabled: false,
    interval: 30,
    guardianEmail: "",
    guardianPhone: "",
    autoAlert: true,
    lastCheckIn: null,
    nextCheckIn: null
  }
  try {
    const raw = localStorage.getItem(CHECKIN_SETTINGS_KEY)
    return raw ? JSON.parse(raw) : {
      enabled: false,
      interval: 30,
      guardianEmail: "",
      guardianPhone: "",
      autoAlert: true,
      lastCheckIn: null,
      nextCheckIn: null
    }
  } catch {
    return {
      enabled: false,
      interval: 30,
      guardianEmail: "",
      guardianPhone: "",
      autoAlert: true,
      lastCheckIn: null,
      nextCheckIn: null
    }
  }
}

function writeCheckInSettings(settings: CheckInSettings) {
  if (typeof window === "undefined") return
  localStorage.setItem(CHECKIN_SETTINGS_KEY, JSON.stringify(settings))
}

export default function SafetyCheckIn() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<CheckInSettings>(readCheckInSettings())
  const [timeUntilNext, setTimeUntilNext] = useState<number>(0)
  const [isOverdue, setIsOverdue] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const alertSentRef = useRef(false)

  // Update settings
  const updateSetting = (key: keyof CheckInSettings, value: any) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    writeCheckInSettings(newSettings)
  }

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
        },
        (error) => {
          console.log("[SafeSteps] Location error:", error.message)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      )
    }
  }, [])

  // Calculate time until next check-in
  useEffect(() => {
    if (!settings.enabled || !settings.nextCheckIn) {
      setTimeUntilNext(0)
      setIsOverdue(false)
      return
    }

    const updateTimer = () => {
      const now = new Date().getTime()
      const nextCheckInTime = new Date(settings.nextCheckIn!).getTime()
      const timeDiff = nextCheckInTime - now

      if (timeDiff <= 0) {
        setTimeUntilNext(0)
        setIsOverdue(true)
        
        // Send overdue alert if enabled and not already sent
        if (settings.autoAlert && !alertSentRef.current) {
          sendOverdueAlert()
          alertSentRef.current = true
        }
      } else {
        setTimeUntilNext(Math.floor(timeDiff / 1000))
        setIsOverdue(false)
        alertSentRef.current = false
      }
    }

    updateTimer()
    intervalRef.current = setInterval(updateTimer, 1000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [settings.enabled, settings.nextCheckIn, settings.autoAlert])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  const performCheckIn = async () => {
    const now = new Date()
    const nextCheckIn = new Date(now.getTime() + settings.interval * 60000)

    const newSettings = {
      ...settings,
      lastCheckIn: now.toISOString(),
      nextCheckIn: nextCheckIn.toISOString()
    }

    setSettings(newSettings)
    writeCheckInSettings(newSettings)

    // Send check-in notification to guardian
    if (settings.guardianEmail || settings.guardianPhone) {
      await sendCheckInNotification()
    }

    toast({
      title: "Check-in completed",
      description: `Next check-in in ${settings.interval} minutes.`,
    })
  }

  const sendCheckInNotification = async () => {
    const locationText = currentLocation 
      ? `https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`
      : "Location unavailable"

    const checkInMessage = `✅ Safety Check-in from SafeSteps

I'm safe and doing well!

📍 Location: ${locationText}
⏰ Time: ${new Date().toLocaleString()}
🔄 Next check-in: ${new Date(settings.nextCheckIn || Date.now() + settings.interval * 60000).toLocaleString()}

This is an automated safety check-in from SafeSteps.`

    try {
      // Send to guardian
      if (settings.guardianEmail) {
        const mailtoHref = `mailto:${settings.guardianEmail}?subject=✅ SafeSteps Check-in&body=${encodeURIComponent(checkInMessage)}`
        window.open(mailtoHref, '_blank')
      }
      if (settings.guardianPhone) {
        const smsHref = `sms:${settings.guardianPhone}?body=${encodeURIComponent(checkInMessage)}`
        window.open(smsHref, '_blank')
      }

      // Send to backend
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "safety-checkin",
          message: checkInMessage,
          location: currentLocation,
          guardian: { email: settings.guardianEmail, phone: settings.guardianPhone },
          timestamp: new Date().toISOString(),
        }),
      })
    } catch (error) {
      console.log("[SafeSteps] Check-in notification failed:", error)
    }
  }

  const sendOverdueAlert = async () => {
    const locationText = currentLocation 
      ? `https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`
      : "Location unavailable"

    const overdueMessage = `🚨 MISSED CHECK-IN ALERT from SafeSteps

I missed my scheduled safety check-in!

📍 Last known location: ${locationText}
⏰ Expected check-in: ${new Date(settings.nextCheckIn || Date.now()).toLocaleString()}
🕐 Overdue by: ${formatTime(Math.abs(timeUntilNext))}

Please check on me or contact me immediately.

This is an automated alert from SafeSteps safety app.`

    try {
      // Send to guardian
      if (settings.guardianEmail) {
        const mailtoHref = `mailto:${settings.guardianEmail}?subject=🚨 MISSED CHECK-IN - SafeSteps&body=${encodeURIComponent(overdueMessage)}`
        window.open(mailtoHref, '_blank')
      }
      if (settings.guardianPhone) {
        const smsHref = `sms:${settings.guardianPhone}?body=${encodeURIComponent(overdueMessage)}`
        window.open(smsHref, '_blank')
      }

      // Send to backend
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "missed-checkin",
          message: overdueMessage,
          location: currentLocation,
          guardian: { email: settings.guardianEmail, phone: settings.guardianPhone },
          timestamp: new Date().toISOString(),
        }),
      })

      toast({
        title: "Overdue alert sent",
        description: "Your guardian has been notified about the missed check-in.",
        variant: "destructive",
      })
    } catch (error) {
      console.log("[SafeSteps] Overdue alert failed:", error)
    }
  }

  const startCheckInSystem = () => {
    if (!settings.guardianEmail && !settings.guardianPhone) {
      toast({
        title: "Guardian contact required",
        description: "Please add a guardian email or phone number to enable check-ins.",
        variant: "destructive"
      })
      return
    }

    const now = new Date()
    const nextCheckIn = new Date(now.getTime() + settings.interval * 60000)

    const newSettings = {
      ...settings,
      enabled: true,
      lastCheckIn: now.toISOString(),
      nextCheckIn: nextCheckIn.toISOString()
    }

    setSettings(newSettings)
    writeCheckInSettings(newSettings)

    toast({
      title: "Check-in system started",
      description: `Next check-in in ${settings.interval} minutes.`,
    })
  }

  const stopCheckInSystem = () => {
    const newSettings = {
      ...settings,
      enabled: false,
      nextCheckIn: null
    }
    setSettings(newSettings)
    writeCheckInSettings(newSettings)
    toast({
      title: "Check-in system stopped",
      description: "Safety check-ins have been disabled.",
    })
  }

  return (
    <Card className={isOverdue ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50/50"}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isOverdue ? 'text-red-700' : 'text-green-700'}`}>
          {isOverdue ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
          Safety Check-in
          {isOverdue && <Badge variant="destructive">OVERDUE</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!settings.enabled ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Set up automatic safety check-ins to let your guardian know you're safe at regular intervals.
            </p>
            
            <div className="space-y-3">
              <div className="grid gap-1.5">
                <Label htmlFor="interval">Check-in interval (minutes)</Label>
                <Input
                  id="interval"
                  type="number"
                  min="5"
                  max="240"
                  value={settings.interval}
                  onChange={(e) => updateSetting('interval', parseInt(e.target.value) || 30)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="guardian-email">Guardian Email</Label>
                <Input
                  id="guardian-email"
                  type="email"
                  placeholder="guardian@example.com"
                  value={settings.guardianEmail}
                  onChange={(e) => updateSetting('guardianEmail', e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="guardian-phone">Guardian Phone</Label>
                <Input
                  id="guardian-phone"
                  type="tel"
                  placeholder="+1 555 123 4567"
                  value={settings.guardianPhone}
                  onChange={(e) => updateSetting('guardianPhone', e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto-alert on missed check-in</label>
                <Switch
                  checked={settings.autoAlert}
                  onCheckedChange={(checked) => updateSetting('autoAlert', checked)}
                />
              </div>
            </div>

            <Button onClick={startCheckInSystem} className="w-full">
              <Bell className="h-4 w-4 mr-2" />
              Start Check-in System
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {isOverdue ? (
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-red-600">
                  OVERDUE
                </div>
                <p className="text-lg font-semibold text-red-700">
                  Check-in is overdue by {formatTime(Math.abs(timeUntilNext))}
                </p>
                <div className="flex gap-2">
                  <Button onClick={performCheckIn} className="flex-1">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Check In Now
                  </Button>
                  <Button variant="outline" onClick={stopCheckInSystem}>
                    <BellOff className="h-4 w-4 mr-2" />
                    Stop
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-3xl font-bold text-green-600">
                  {formatTime(timeUntilNext)}
                </div>
                <p className="text-lg font-semibold text-green-700">
                  Next check-in in
                </p>
                <Button onClick={performCheckIn} className="w-full">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Check In Now
                </Button>
                <Button variant="outline" onClick={stopCheckInSystem} className="w-full">
                  <BellOff className="h-4 w-4 mr-2" />
                  Stop Check-ins
                </Button>
              </div>
            )}

            {/* Status Information */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last check-in:</span>
                <span>{settings.lastCheckIn ? new Date(settings.lastCheckIn).toLocaleString() : "Never"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Interval:</span>
                <span>{settings.interval} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Guardian:</span>
                <span>{settings.guardianEmail || settings.guardianPhone || "Not set"}</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              {settings.guardianPhone && (
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <a href={`tel:${settings.guardianPhone}`}>
                    <Phone className="h-4 w-4 mr-2" />
                    Call Guardian
                  </a>
                </Button>
              )}
              {settings.guardianPhone && (
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <a href={`sms:${settings.guardianPhone}`}>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Text Guardian
                  </a>
                </Button>
              )}
            </div>

            {currentLocation && (
              <div className="text-xs text-muted-foreground text-center">
                <MapPin className="h-3 w-3 inline mr-1" />
                Location: {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}


