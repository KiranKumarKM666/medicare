"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bell, Calendar, Shield, Sparkles } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 py-20 md:py-32">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="container mx-auto">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              <span>AI-Powered Health Management</span>
            </div>
            
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
              Never Miss Your Medicine{" "}
              <span className="text-primary">Again</span>
            </h1>
            
            <p className="max-w-lg text-pretty text-lg text-muted-foreground">
              Track your diseases, set intelligent medicine reminders, receive WhatsApp alerts, 
              and get AI-powered medicine suggestions. Your personal health companion.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Button size="lg" asChild className="gap-2">
                <Link href="/register">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">
                  Login with Phone
                </Link>
              </Button>
            </div>

            <div className="flex items-center gap-6 pt-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20">
                  <Shield className="h-4 w-4 text-accent-foreground" />
                </div>
                <span className="text-sm text-muted-foreground">Secure & Private</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
                  <Bell className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">Smart Reminders</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto max-w-md">
              {/* Main card */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-primary/10">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-card-foreground">Today&apos;s Reminders</h3>
                  <span className="text-sm text-muted-foreground">3 medicines</span>
                </div>
                
                <div className="space-y-3">
                  <MedicineCard 
                    name="Metformin 500mg" 
                    time="8:00 AM" 
                    status="completed" 
                    icon="pill"
                  />
                  <MedicineCard 
                    name="Vitamin D3" 
                    time="1:00 PM" 
                    status="upcoming" 
                    icon="vitamin"
                  />
                  <MedicineCard 
                    name="Lisinopril 10mg" 
                    time="8:00 PM" 
                    status="pending" 
                    icon="heart"
                  />
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg bg-accent/10 p-3">
                  <Calendar className="h-5 w-5 text-accent-foreground" />
                  <span className="text-sm text-accent-foreground">Next checkup: March 15, 2026</span>
                </div>
              </div>

              {/* Floating card */}
              <div className="absolute -right-4 -top-4 rounded-xl border border-border bg-card p-3 shadow-lg md:-right-8">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 animate-pulse rounded-full bg-accent" />
                  <span className="text-sm font-medium text-card-foreground">WhatsApp Alert Active</span>
                </div>
              </div>

              {/* Stats card */}
              <div className="absolute -bottom-4 -left-4 rounded-xl border border-border bg-card p-3 shadow-lg md:-left-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">98%</p>
                  <p className="text-xs text-muted-foreground">Adherence Rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function MedicineCard({ 
  name, 
  time, 
  status 
}: { 
  name: string
  time: string
  status: "completed" | "upcoming" | "pending"
  icon: string
}) {
  const statusColors = {
    completed: "bg-accent/20 text-accent-foreground border-accent/30",
    upcoming: "bg-primary/20 text-primary border-primary/30",
    pending: "bg-muted text-muted-foreground border-muted"
  }

  return (
    <div className={`flex items-center justify-between rounded-lg border p-3 ${statusColors[status]}`}>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/50">
          <span className="text-lg">
            {status === "completed" ? "✓" : status === "upcoming" ? "⏰" : "○"}
          </span>
        </div>
        <div>
          <p className="font-medium">{name}</p>
          <p className="text-xs opacity-70">{time}</p>
        </div>
      </div>
      <span className="text-xs font-medium capitalize">{status}</span>
    </div>
  )
}
