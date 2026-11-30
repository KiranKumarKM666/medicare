"use client"

import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Diabetes Patient",
    content: "MediCare Reminder has been a lifesaver! The WhatsApp alerts ensure I never miss my insulin doses. The medicine information feature helps me understand my medications better.",
    rating: 5,
    avatar: "PS"
  },
  {
    name: "Rajesh Kumar",
    role: "Heart Patient",
    content: "Managing multiple medications for my heart condition was overwhelming. This app organized everything perfectly. The AI suggestions even helped my doctor optimize my treatment.",
    rating: 5,
    avatar: "RK"
  },
  {
    name: "Anita Patel",
    role: "Caregiver",
    content: "I use this app to manage my elderly mother's medications. The reminder system and report uploads make it so easy to keep her doctor informed about her progress.",
    rating: 5,
    avatar: "AP"
  }
]

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="px-4 py-20">
      <div className="container mx-auto">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            Trusted by <span className="text-primary">Thousands</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            See how MediCare Reminder is helping people manage their health better every day.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-8 rounded-2xl border border-border bg-card px-8 py-6">
            <Stat value="50,000+" label="Active Users" />
            <div className="hidden h-12 w-px bg-border md:block" />
            <Stat value="2M+" label="Reminders Sent" />
            <div className="hidden h-12 w-px bg-border md:block" />
            <Stat value="98%" label="Satisfaction Rate" />
            <div className="hidden h-12 w-px bg-border md:block" />
            <Stat value="500+" label="Medicines Database" />
          </div>
        </div>
      </div>
    </section>
  )
}

function TestimonialCard({ 
  name, 
  role, 
  content, 
  rating, 
  avatar 
}: { 
  name: string
  role: string
  content: string
  rating: number
  avatar: string
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg">
      <div className="mb-4 flex gap-1">
        {Array.from({ length: rating }).map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-primary text-primary" />
        ))}
      </div>
      <p className="mb-6 flex-1 text-muted-foreground">&ldquo;{content}&rdquo;</p>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
          {avatar}
        </div>
        <div>
          <p className="font-semibold text-card-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold text-primary md:text-3xl">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
