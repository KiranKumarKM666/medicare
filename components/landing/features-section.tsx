"use client"

import { 
  Activity, 
  Bell, 
  Brain, 
  FileText, 
  MessageSquare, 
  Pill, 
  Search, 
  Shield 
} from "lucide-react"

const features = [
  {
    icon: Activity,
    title: "Disease Tracking",
    description: "Monitor multiple health conditions including diabetes, blood pressure, thyroid, and more in one place."
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description: "Set customizable medicine reminders for morning, afternoon, and night with intelligent scheduling."
  },
  {
    icon: MessageSquare,
    title: "WhatsApp Alerts",
    description: "Receive timely medicine reminders directly on WhatsApp so you never miss a dose."
  },
  {
    icon: Pill,
    title: "Pill Information",
    description: "Access detailed information about your medicines including uses, dosage, and side effects."
  },
  {
    icon: Brain,
    title: "AI Medicine Suggestions",
    description: "Get intelligent medicine recommendations based on your health conditions and medical history."
  },
  {
    icon: FileText,
    title: "Medical Reports",
    description: "Upload and store your lab reports, prescriptions, and medical documents securely."
  },
  {
    icon: Search,
    title: "Medicine Search",
    description: "Search and explore medicines, find alternatives, and compare different treatment options."
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your health data is encrypted and protected with enterprise-grade security."
  }
]

export function FeaturesSection() {
  return (
    <section id="features" className="bg-muted/30 px-4 py-20">
      <div className="container mx-auto">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            Everything You Need for{" "}
            <span className="text-primary">Better Health</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Comprehensive health management tools designed to help you stay on top of your 
            medications and health conditions.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description 
}: { 
  icon: React.ElementType
  title: string
  description: string 
}) {
  return (
    <div className="group relative rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="mb-2 font-semibold text-card-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
