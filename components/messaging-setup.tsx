"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  AlertTriangle, 
  CheckCircle, 
  Settings,
  Info,
  Smartphone,
  Monitor
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function MessagingSetup() {
  const { toast } = useToast()
  const [testPhone, setTestPhone] = useState("")
  const [testEmail, setTestEmail] = useState("")

  const testSMS = () => {
    if (!testPhone.trim()) {
      toast({
        title: "Phone number required",
        description: "Please enter a phone number to test SMS.",
        variant: "destructive"
      })
      return
    }

    const testMessage = "Test message from SafeSteps - SMS functionality is working!"
    const smsHref = `sms:${testPhone}?body=${encodeURIComponent(testMessage)}`
    
    try {
      window.open(smsHref, '_blank')
      toast({
        title: "SMS test initiated",
        description: "Your device's messaging app should open. Complete the message to test.",
      })
    } catch (error) {
      toast({
        title: "SMS test failed",
        description: "Could not open messaging app. Make sure you're on a mobile device.",
        variant: "destructive"
      })
    }
  }

  const testEmailFunction = () => {
    if (!testEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address to test email.",
        variant: "destructive"
      })
      return
    }

    const testMessage = "Test message from SafeSteps - Email functionality is working!"
    const mailtoHref = `mailto:${testEmail}?subject=SafeSteps Test&body=${encodeURIComponent(testMessage)}`
    
    try {
      window.open(mailtoHref, '_blank')
      toast({
        title: "Email test initiated",
        description: "Your device's email app should open. Complete the email to test.",
      })
    } catch (error) {
      toast({
        title: "Email test failed",
        description: "Could not open email app.",
        variant: "destructive"
      })
    }
  }

  const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Messaging Setup & Troubleshooting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Status */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Current Messaging Method:</strong> The app uses device-native messaging apps (SMS/Email) 
              rather than automatic sending. This means messages will open in your device's messaging app 
              where you need to confirm sending.
            </AlertDescription>
          </Alert>

          {/* Device Compatibility */}
          <div className="space-y-2">
            <h4 className="font-medium">Device Compatibility</h4>
            <div className="flex items-center gap-2">
              {isMobile() ? (
                <>
                  <Smartphone className="h-4 w-4 text-green-600" />
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                    Mobile Device Detected
                  </Badge>
                  <span className="text-sm text-muted-foreground">SMS and Email should work</span>
                </>
              ) : (
                <>
                  <Monitor className="h-4 w-4 text-yellow-600" />
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                    Desktop Browser
                  </Badge>
                  <span className="text-sm text-muted-foreground">Only email will work, SMS requires mobile</span>
                </>
              )}
            </div>
          </div>

          {/* Test Messaging */}
          <div className="space-y-4">
            <h4 className="font-medium">Test Messaging Functionality</h4>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="test-phone">Test Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    id="test-phone"
                    type="tel"
                    placeholder="+1 555 123 4567"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                  />
                  <Button onClick={testSMS} disabled={!isMobile()}>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Test SMS
                  </Button>
                </div>
                {!isMobile() && (
                  <p className="text-xs text-yellow-600">
                    SMS testing requires a mobile device
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="test-email">Test Email Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="test-email"
                    type="email"
                    placeholder="test@example.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                  />
                  <Button onClick={testEmailFunction}>
                    <Mail className="h-4 w-4 mr-2" />
                    Test Email
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Setup Instructions */}
          <div className="space-y-4">
            <h4 className="font-medium">Setup Instructions</h4>
            
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800">1. Add Emergency Contacts</p>
                    <p className="text-blue-700">Go to the Emergency tab and add your emergency contacts with phone numbers and email addresses.</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-green-800">2. Test on Mobile Device</p>
                    <p className="text-green-700">For best results, use the app on a mobile device where SMS and email apps are available.</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">3. Manual Confirmation Required</p>
                    <p className="text-yellow-700">When you trigger an emergency alert, your device's messaging app will open. You need to manually confirm sending each message.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Troubleshooting */}
          <div className="space-y-4">
            <h4 className="font-medium">Troubleshooting</h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium">Messages not opening?</p>
                  <p className="text-muted-foreground">Make sure you have SMS and email apps installed on your device.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium">No emergency contacts?</p>
                  <p className="text-muted-foreground">Add emergency contacts in the Emergency tab before testing messaging features.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium">Using desktop browser?</p>
                  <p className="text-muted-foreground">SMS features require a mobile device. Email will work on desktop if you have an email client configured.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Alternative Solutions */}
          <div className="space-y-4">
            <h4 className="font-medium">Alternative Solutions</h4>
            
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="space-y-2 text-sm">
                <p className="font-medium">For Automatic Messaging (Advanced Setup):</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Configure Resend API for automatic emails</li>
                  <li>Set up Twilio or AWS SNS for automatic SMS</li>
                  <li>Add environment variables: RESEND_API_KEY, RESEND_FROM_EMAIL</li>
                  <li>Configure webhook URL for custom messaging services</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-2">
                  This requires backend configuration and API keys. Contact your developer for setup.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
