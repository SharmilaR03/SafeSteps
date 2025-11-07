"use client"

import React, { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Phone, MessageSquare, Mail, MapPin, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type EmergencyContact = {
  name: string
  phone: string
  email?: string
  relationship: string
}

const EMERGENCY_CONTACTS_KEY = "safesteps:emergency-contacts"

function readEmergencyContacts(): EmergencyContact[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(EMERGENCY_CONTACTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeEmergencyContacts(contacts: EmergencyContact[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(EMERGENCY_CONTACTS_KEY, JSON.stringify(contacts))
}

export default function EmergencySOS() {
  const { toast } = useToast()
  const [isActivated, setIsActivated] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(readEmergencyContacts())

  // Get current location
  React.useEffect(() => {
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

  const startCountdown = () => {
    setIsActivated(true)
    setCountdown(5)
    
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!)
          triggerEmergencyAlert()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const cancelEmergency = () => {
    setIsActivated(false)
    setCountdown(0)
    if (countdownRef.current) {
      clearInterval(countdownRef.current)
    }
    toast({
      title: "Emergency cancelled",
      description: "Emergency alert has been cancelled.",
    })
  }

  const triggerEmergencyAlert = async () => {
    try {
      // Send emergency alert to all contacts
      const locationText = currentLocation 
        ? `https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`
        : "Location unavailable"

      const emergencyMessage = `🚨 EMERGENCY ALERT from SafeSteps 🚨
      
I need immediate help! This is an emergency alert.

📍 Location: ${locationText}
⏰ Time: ${new Date().toLocaleString()}

Please contact me immediately or call emergency services if you cannot reach me.

This message was sent automatically by SafeSteps safety app.`

      // Send to emergency contacts
      let contactsNotified = 0
      for (const contact of emergencyContacts) {
        try {
          if (contact.phone) {
            const smsHref = `sms:${contact.phone}?body=${encodeURIComponent(emergencyMessage)}`
            window.open(smsHref, '_blank')
            contactsNotified++
          }
          if (contact.email) {
            const mailtoHref = `mailto:${contact.email}?subject=🚨 EMERGENCY ALERT - SafeSteps&body=${encodeURIComponent(emergencyMessage)}`
            window.open(mailtoHref, '_blank')
            contactsNotified++
          }
        } catch (error) {
          console.log("[SafeSteps] Failed to open messaging for contact:", contact.name, error)
        }
      }

      if (contactsNotified === 0) {
        toast({
          title: "No emergency contacts configured",
          description: "Please add emergency contacts in the Emergency tab first.",
          variant: "destructive",
        })
        return
      }

      // Also send to backend if configured
      try {
        await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "emergency-sos",
            message: emergencyMessage,
            location: currentLocation,
            contacts: emergencyContacts,
            timestamp: new Date().toISOString(),
          }),
        })
      } catch (e) {
        console.log("[SafeSteps] Backend alert failed:", e)
      }

      toast({
        title: "Emergency alert initiated!",
        description: `Messaging apps opened for ${contactsNotified} contact(s). Complete the messages to send alerts. Stay safe!`,
        variant: "destructive",
      })

      setIsActivated(false)
    } catch (error) {
      toast({
        title: "Emergency alert failed",
        description: "Please call emergency services directly: 100 (Police), 101 (Fire), 102 (Ambulance)",
        variant: "destructive",
      })
    }
  }

  const addEmergencyContact = () => {
    const name = prompt("Contact name:")
    const phone = prompt("Phone number:")
    const email = prompt("Email (optional):")
    const relationship = prompt("Relationship (e.g., Family, Friend):")

    if (name && phone) {
      const newContact: EmergencyContact = {
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim() || undefined,
        relationship: relationship?.trim() || "Contact"
      }
      const updated = [...emergencyContacts, newContact]
      setEmergencyContacts(updated)
      writeEmergencyContacts(updated)
      toast({
        title: "Emergency contact added",
        description: `${newContact.name} has been added to your emergency contacts.`,
      })
    }
  }

  const removeEmergencyContact = (index: number) => {
    const updated = emergencyContacts.filter((_, i) => i !== index)
    setEmergencyContacts(updated)
    writeEmergencyContacts(updated)
    toast({
      title: "Emergency contact removed",
      description: "Contact has been removed from your emergency list.",
    })
  }

  return (
    <Card className="border-red-200 bg-red-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <Shield className="h-5 w-5" />
          Emergency SOS
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isActivated ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              In case of emergency, press and hold the SOS button for 5 seconds to alert your emergency contacts.
            </p>
            <Button
              size="lg"
              className="w-full h-16 text-lg font-bold bg-red-600 hover:bg-red-700 text-white border-2 border-red-800"
              onMouseDown={startCountdown}
              onTouchStart={startCountdown}
            >
              <AlertTriangle className="h-6 w-6 mr-2" />
              EMERGENCY SOS
            </Button>
            <p className="text-xs text-muted-foreground">
              Hold for 5 seconds to activate
            </p>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div className="text-6xl font-bold text-red-600">
              {countdown}
            </div>
            <p className="text-lg font-semibold text-red-700">
              Emergency Alert in {countdown} seconds...
            </p>
            <Button
              variant="outline"
              onClick={cancelEmergency}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              Cancel Emergency
            </Button>
          </div>
        )}

        {/* Emergency Contacts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Emergency Contacts</h4>
            <Button size="sm" variant="outline" onClick={addEmergencyContact}>
              Add Contact
            </Button>
          </div>
          
          {emergencyContacts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No emergency contacts added. Add contacts to receive emergency alerts.
            </p>
          ) : (
            <div className="space-y-2">
              {emergencyContacts.map((contact, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div className="flex-1">
                    <div className="font-medium">{contact.name}</div>
                    <div className="text-sm text-muted-foreground">{contact.relationship}</div>
                    <div className="text-sm text-muted-foreground">{contact.phone}</div>
                    {contact.email && (
                      <div className="text-sm text-muted-foreground">{contact.email}</div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {contact.phone && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`tel:${contact.phone}`}>
                          <Phone className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    {contact.phone && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`sms:${contact.phone}`}>
                          <MessageSquare className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    {contact.email && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`mailto:${contact.email}`}>
                          <Mail className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => removeEmergencyContact(index)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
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
            <Button variant="outline" size="sm" asChild>
              <a href="tel:1091">
                <Phone className="h-4 w-4 mr-2" />
                Women Helpline
              </a>
            </Button>
          </div>
        </div>

        {currentLocation && (
          <div className="text-xs text-muted-foreground text-center">
            <MapPin className="h-3 w-3 inline mr-1" />
            Location: {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
