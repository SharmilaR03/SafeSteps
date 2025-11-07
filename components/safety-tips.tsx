"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  BookOpen, 
  Shield, 
  MapPin, 
  Phone, 
  Users, 
  Clock, 
  AlertTriangle,
  Lightbulb,
  Heart,
  Eye
} from "lucide-react"

type SafetyTip = {
  id: string
  category: string
  title: string
  description: string
  icon: React.ReactNode
  priority: "high" | "medium" | "low"
}

const safetyTips: SafetyTip[] = [
  {
    id: "1",
    category: "General Safety",
    title: "Stay Alert and Aware",
    description: "Always be aware of your surroundings. Avoid using headphones or being distracted by your phone when walking alone, especially at night.",
    icon: <Eye className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "2",
    category: "General Safety",
    title: "Trust Your Instincts",
    description: "If something feels wrong, it probably is. Don't ignore your gut feelings. It's better to be safe than sorry.",
    icon: <Heart className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "3",
    category: "Transportation",
    title: "Share Your Route",
    description: "Always share your travel plans with someone you trust. Let them know your route, expected arrival time, and when you've reached your destination safely.",
    icon: <MapPin className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "4",
    category: "Transportation",
    title: "Use Licensed Transport",
    description: "Always use licensed taxis, ride-sharing services, or public transport. Avoid unlicensed vehicles, especially at night.",
    icon: <Shield className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "5",
    category: "Emergency Preparedness",
    title: "Keep Emergency Numbers Ready",
    description: "Save emergency numbers in your phone and memorize them. Include local police, fire, ambulance, and women's helpline numbers.",
    icon: <Phone className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "6",
    category: "Social Safety",
    title: "Meet in Public Places",
    description: "When meeting someone new, always choose a public place with good lighting and people around. Inform a friend about your meeting.",
    icon: <Users className="h-5 w-5" />,
    priority: "medium"
  },
  {
    id: "7",
    category: "Technology Safety",
    title: "Use Safety Apps",
    description: "Install and use safety apps like SafeSteps. Keep your location sharing enabled with trusted contacts when traveling alone.",
    icon: <Shield className="h-5 w-5" />,
    priority: "medium"
  },
  {
    id: "8",
    category: "Night Safety",
    title: "Avoid Dark Areas",
    description: "Stick to well-lit, populated areas when walking at night. If possible, walk with a friend or use transportation instead of walking alone.",
    icon: <AlertTriangle className="h-5 w-5" />,
    priority: "high"
  },
  {
    id: "9",
    category: "Digital Safety",
    title: "Be Careful with Social Media",
    description: "Don't share your exact location or travel plans on social media. Be cautious about who can see your posts and personal information.",
    icon: <Eye className="h-5 w-5" />,
    priority: "medium"
  },
  {
    id: "10",
    category: "Self-Defense",
    title: "Learn Basic Self-Defense",
    description: "Consider taking self-defense classes. Even basic techniques can help you escape dangerous situations and give you confidence.",
    icon: <Shield className="h-5 w-5" />,
    priority: "medium"
  }
]

const emergencyNumbers = [
  { name: "Police", number: "100", description: "Emergency police assistance" },
  { name: "Fire Service", number: "101", description: "Fire and rescue services" },
  { name: "Ambulance", number: "102", description: "Medical emergency" },
  { name: "Women Helpline", number: "1091", description: "24/7 women's safety helpline" },
  { name: "Domestic Violence", number: "181", description: "Domestic violence helpline" },
  { name: "Child Helpline", number: "1098", description: "Child protection services" }
]

export default function SafetyTips() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [showEmergencyNumbers, setShowEmergencyNumbers] = useState(false)

  const categories = ["all", ...Array.from(new Set(safetyTips.map(tip => tip.category)))]
  
  const filteredTips = selectedCategory === "all" 
    ? safetyTips 
    : safetyTips.filter(tip => tip.category === selectedCategory)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200"
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low": return "bg-green-100 text-green-800 border-green-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Safety Tips & Resources
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="capitalize"
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Safety Tips */}
          <div className="grid gap-4">
            {filteredTips.map((tip) => (
              <div key={tip.id} className="p-4 border rounded-lg bg-white">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1 text-primary">
                    {tip.icon}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{tip.title}</h4>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getPriorityColor(tip.priority)}`}
                      >
                        {tip.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{tip.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Numbers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Emergency Numbers
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEmergencyNumbers(!showEmergencyNumbers)}
            >
              {showEmergencyNumbers ? "Hide" : "Show"}
            </Button>
          </CardTitle>
        </CardHeader>
        {showEmergencyNumbers && (
          <CardContent>
            <div className="grid gap-3">
              {emergencyNumbers.map((emergency, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <div className="font-medium text-red-900">{emergency.name}</div>
                    <div className="text-sm text-red-700">{emergency.description}</div>
                  </div>
                  <Button asChild className="bg-red-600 hover:bg-red-700">
                    <a href={`tel:${emergency.number}`}>
                      <Phone className="h-4 w-4 mr-2" />
                      {emergency.number}
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Safety Reminders */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Lightbulb className="h-5 w-5" />
            Daily Safety Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span>Check your phone battery before leaving home</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span>Share your location with trusted contacts</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span>Let someone know your plans and expected return time</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-600" />
              <span>Keep emergency contacts updated in your phone</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


