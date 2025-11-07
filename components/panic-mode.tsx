"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Phone, 
  MessageSquare, 
  MapPin,
  Shield,
  Eye,
  EyeOff
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type PanicModeSettings = {
  enabled: boolean
  autoCall: boolean
  autoMessage: boolean
  silentMode: boolean
  quickActions: boolean
}

const PANIC_SETTINGS_KEY = "safesteps:panic-settings"

function readPanicSettings(): PanicModeSettings {
  if (typeof window === "undefined") return {
    enabled: false,
    autoCall: false,
    autoMessage: true,
    silentMode: false,
    quickActions: true
  }
  try {
    const raw = localStorage.getItem(PANIC_SETTINGS_KEY)
    return raw ? JSON.parse(raw) : {
      enabled: false,
      autoCall: false,
      autoMessage: true,
      silentMode: false,
      quickActions: true
    }
  } catch {
    return {
      enabled: false,
      autoCall: false,
      autoMessage: true,
      silentMode: false,
      quickActions: true
    }
  }
}

function writePanicSettings(settings: PanicModeSettings) {
  if (typeof window === "undefined") return
  localStorage.setItem(PANIC_SETTINGS_KEY, JSON.stringify(settings))
}

export default function PanicMode() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<PanicModeSettings>(readPanicSettings())
  const [isActive, setIsActive] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [emergencyContacts, setEmergencyContacts] = useState<Array<{name: string, phone: string}>>([])

  // Load emergency contacts
  useEffect(() => {
    try {
      const raw = localStorage.getItem("safesteps:emergency-contacts")
      if (raw) {
        const contacts = JSON.parse(raw)
        setEmergencyContacts(contacts.map((c: any) => ({ name: c.name, phone: c.phone })))
      }
    } catch {
      // ignore
    }
  }, [])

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

  const updateSetting = (key: keyof PanicModeSettings, value: boolean) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    writePanicSettings(newSettings)
  }

  const activatePanicMode = async () => {
    setIsActive(true)
    
    const locationText = currentLocation 
      ? `https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`
      : "Location unavailable"

    const panicMessage = `🚨 PANIC ALERT from SafeSteps 🚨
    
I'm in a dangerous situation and need immediate help!

📍 Location: ${locationText}
⏰ Time: ${new Date().toLocaleString()}

Please contact me immediately or call emergency services.

This is an automated panic alert from SafeSteps safety app.`

    try {
      // Send panic alerts to emergency contacts
      for (const contact of emergencyContacts) {
        if (settings.autoMessage && contact.phone) {
          const smsHref = `sms:${contact.phone}?body=${encodeURIComponent(panicMessage)}`
          window.open(smsHref, '_blank')
        }
        if (settings.autoCall && contact.phone) {
          // Small delay between actions to avoid overwhelming the device
          setTimeout(() => {
            window.open(`tel:${contact.phone}`, '_blank')
          }, 1000)
        }
      }

      // Send to backend
      try {
        await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "panic-mode",
            message: panicMessage,
            location: currentLocation,
            contacts: emergencyContacts,
            timestamp: new Date().toISOString(),
          }),
        })
      } catch (e) {
        console.log("[SafeSteps] Backend panic alert failed:", e)
      }

      toast({
        title: "Panic mode activated!",
        description: "Emergency contacts have been notified. Stay safe!",
        variant: "destructive",
      })

      // Auto-deactivate after 30 seconds
      setTimeout(() => {
        setIsActive(false)
      }, 30000)

    } catch (error) {
      toast({
        title: "Panic alert failed",
        description: "Please call emergency services directly: 100 (Police), 101 (Fire), 102 (Ambulance)",
        variant: "destructive",
      })
    }
  }

  const deactivatePanicMode = () => {
    setIsActive(false)
    toast({
      title: "Panic mode deactivated",
      description: "Panic mode has been turned off.",
    })
  }

  if (!settings.enabled) {
    return (
      <Card className="border-orange-200 bg-orange-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <Shield className="h-5 w-5" />
            Panic Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Panic mode provides quick access to emergency features and can send automatic alerts to your emergency contacts.
          </p>
          <div className="flex items-center space-x-2">
            <Switch
              id="enable-panic"
              checked={settings.enabled}
              onCheckedChange={(checked) => updateSetting('enabled', checked)}
            />
            <label htmlFor="enable-panic" className="text-sm font-medium">
              Enable Panic Mode
            </label>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`border-2 ${isActive ? 'border-red-500 bg-red-50' : 'border-orange-200 bg-orange-50/50'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isActive ? 'text-red-700' : 'text-orange-700'}`}>
          <Shield className="h-5 w-5" />
          Panic Mode
          {isActive && <Badge variant="destructive">ACTIVE</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isActive ? (
          <>
            {/* Panic Mode Settings */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto-send messages</label>
                <Switch
                  checked={settings.autoMessage}
                  onCheckedChange={(checked) => updateSetting('autoMessage', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto-call contacts</label>
                <Switch
                  checked={settings.autoCall}
                  onCheckedChange={(checked) => updateSetting('autoCall', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Silent mode</label>
                <Switch
                  checked={settings.silentMode}
                  onCheckedChange={(checked) => updateSetting('silentMode', checked)}
                />
              </div>
            </div>

            {/* Panic Button */}
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                In an emergency, tap the panic button to instantly alert your emergency contacts.
              </p>
              <Button
                size="lg"
                className={`w-full h-16 text-lg font-bold ${
                  isActive 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-orange-600 hover:bg-orange-700'
                } text-white border-2 border-orange-800`}
                onClick={activatePanicMode}
              >
                <AlertTriangle className="h-6 w-6 mr-2" />
                PANIC MODE
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center space-y-4">
            <div className="text-4xl font-bold text-red-600">
              PANIC ACTIVE
            </div>
            <p className="text-lg font-semibold text-red-700">
              Emergency contacts have been notified
            </p>
            <Button
              variant="outline"
              onClick={deactivatePanicMode}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              Deactivate Panic Mode
            </Button>
          </div>
        )}

        {/* Quick Actions */}
        {settings.quickActions && (
          <div className="space-y-2">
            <h4 className="font-medium">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href="tel:100">
                  <Phone className="h-4 w-4 mr-2" />
                  Police (100)
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="tel:1091">
                  <Phone className="h-4 w-4 mr-2" />
                  Women Helpline
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="tel:101">
                  <Phone className="h-4 w-4 mr-2" />
                  Fire (101)
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="tel:102">
                  <Phone className="h-4 w-4 mr-2" />
                  Ambulance (102)
                </a>
              </Button>
            </div>
          </div>
        )}

        {/* Emergency Contacts Status */}
        {emergencyContacts.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <MessageSquare className="h-3 w-3 inline mr-1" />
            {emergencyContacts.length} emergency contact(s) configured
          </div>
        )}

        {currentLocation && (
          <div className="text-xs text-muted-foreground text-center">
            <MapPin className="h-3 w-3 inline mr-1" />
            Location: {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}
          </div>
        )}

        {/* Disable Panic Mode */}
        <div className="pt-2 border-t">
          <div className="flex items-center space-x-2">
            <Switch
              id="disable-panic"
              checked={false}
              onCheckedChange={(checked) => updateSetting('enabled', !checked)}
            />
            <label htmlFor="disable-panic" className="text-sm font-medium">
              Disable Panic Mode
            </label>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


