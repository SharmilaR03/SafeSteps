"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  MessageSquare, 
  Smartphone, 
  Monitor, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight,
  Phone,
  Mail
} from "lucide-react"

export default function MessagingGuide() {
  const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  }

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <MessageSquare className="h-5 w-5" />
          How Messaging Works in SafeSteps
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Device Status */}
        <div className="flex items-center gap-2 p-3 bg-white rounded-lg border">
          {isMobile() ? (
            <>
              <Smartphone className="h-5 w-5 text-green-600" />
              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                Mobile Device
              </Badge>
              <span className="text-sm">SMS and Email messaging available</span>
            </>
          ) : (
            <>
              <Monitor className="h-5 w-5 text-yellow-600" />
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                Desktop Browser
              </Badge>
              <span className="text-sm">Email available, SMS requires mobile device</span>
            </>
          )}
        </div>

        {/* How It Works */}
        <div className="space-y-3">
          <h4 className="font-medium">How Emergency Messaging Works:</h4>
          
          <div className="space-y-2">
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg border">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Add Emergency Contacts</p>
                <p className="text-xs text-muted-foreground">Go to Emergency tab and add contacts with phone numbers and email addresses</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg border">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Trigger Emergency Alert</p>
                <p className="text-xs text-muted-foreground">Press the Emergency SOS button or activate Panic Mode</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg border">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Messaging Apps Open</p>
                <p className="text-xs text-muted-foreground">Your device's SMS and email apps will open with pre-filled emergency messages</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg border">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                4
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Confirm and Send</p>
                <p className="text-xs text-muted-foreground">Review the message and tap "Send" in each messaging app to notify your contacts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="space-y-2">
          <h4 className="font-medium text-red-700">Important Notes:</h4>
          
          <div className="space-y-2">
            <div className="flex items-start gap-2 p-2 bg-red-50 rounded border border-red-200">
              <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-red-800">Manual Confirmation Required</p>
                <p className="text-red-700">You must manually confirm sending each message in your device's messaging app</p>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 bg-yellow-50 rounded border border-yellow-200">
              <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800">Device Requirements</p>
                <p className="text-yellow-700">SMS requires a mobile device with messaging app. Email works on desktop if email client is configured</p>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 bg-blue-50 rounded border border-blue-200">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-800">No Internet Required</p>
                <p className="text-blue-700">Uses your device's native messaging apps, so no internet connection needed for SMS</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <h4 className="font-medium">Quick Actions:</h4>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Phone className="h-4 w-4 text-green-600" />
              <span className="text-sm">Call Police: 100</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Phone className="h-4 w-4 text-green-600" />
              <span className="text-sm">Women Helpline: 1091</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Phone className="h-4 w-4 text-green-600" />
              <span className="text-sm">Fire Service: 101</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Phone className="h-4 w-4 text-green-600" />
              <span className="text-sm">Ambulance: 102</span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2">
            <ArrowRight className="h-4 w-4 text-green-600" />
            <span className="font-medium text-green-800">Next Steps:</span>
          </div>
          <p className="text-sm text-green-700 mt-1">
            1. Go to Emergency tab → Add your emergency contacts<br/>
            2. Test messaging functionality in Settings tab<br/>
            3. Practice using Emergency SOS and Panic Mode features
          </p>
        </div>
      </CardContent>
    </Card>
  )
}


