"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/api-client"
import { 
  Activity, 
  Bell, 
  CheckCircle2,
  Clock,
  FileText, 
  Pill, 
  Plus,
  TrendingUp
} from "lucide-react"

interface Disease {
  id: string
  name: string
  added_at: string
}

interface Medicine {
  id: string
  name: string
  dosage: string
  time: string
  timing: string
  taken: number
}

interface Reminder {
  id: string
  medicine_id: string
  medicine_name: string
  time: string
  enabled: number
}

export default function DashboardPage() {
  const [diseases, setDiseases] = useState<Disease[]>([])
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [reports, setReports] = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    // Load data from backend
    Promise.all([
      api.get<{ diseases: Disease[] }>("/api/diseases").catch(() => ({ diseases: [] })),
      api.get<{ medicines: Medicine[] }>("/api/medicines").catch(() => ({ medicines: [] })),
      api.get<{ reminders: Reminder[] }>("/api/reminders").catch(() => ({ reminders: [] })),
      api.get<{ reports: { id: string; name: string }[] }>("/api/reports").catch(() => ({ reports: [] })),
    ]).then(([d, m, r, rep]) => {
      setDiseases(d.diseases)
      setMedicines(m.medicines)
      setReminders(r.reminders)
      setReports(rep.reports)
    })
  }, [])

  const takenMedicines = medicines.filter(m => m.taken).length
  const adherenceRate = medicines.length > 0 ? Math.round((takenMedicines / medicines.length) * 100) : 0

  const nextReminder = reminders.find(r => r.enabled)

  const handleToggleMedicine = async (id: string, currentTaken: number) => {
    const newTaken = !currentTaken
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, taken: newTaken ? 1 : 0 } : m))
    try {
      await api.patch("/api/medicines", { id, taken: newTaken })
    } catch {
      // revert on error
      setMedicines(prev => prev.map(m => m.id === id ? { ...m, taken: currentTaken } : m))
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="My Diseases"
          value={diseases.length.toString()}
          icon={Activity}
          href="/dashboard/diseases"
          color="text-chart-1"
          bgColor="bg-chart-1/10"
        />
        <StatsCard
          title="My Medicines"
          value={medicines.length.toString()}
          icon={Pill}
          href="/dashboard/medicines"
          color="text-chart-2"
          bgColor="bg-chart-2/10"
        />
        <StatsCard
          title="Active Reminders"
          value={reminders.filter(r => r.enabled).length.toString()}
          icon={Bell}
          href="/dashboard/reminders"
          color="text-chart-3"
          bgColor="bg-chart-3/10"
        />
        <StatsCard
          title="Medical Reports"
          value={reports.length.toString()}
          icon={FileText}
          href="/dashboard/reports"
          color="text-chart-4"
          bgColor="bg-chart-4/10"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Today&apos;s Medicines</CardTitle>
            <Link href="/dashboard/medicines">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {medicines.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Pill className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <p className="text-muted-foreground">No medicines added yet</p>
                <Link href="/dashboard/medicines">
                  <Button variant="outline" size="sm" className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Medicine
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {medicines.slice(0, 4).map((medicine) => (
                  <MedicineItem 
                    key={medicine.id} 
                    medicine={medicine}
                    onToggle={() => handleToggleMedicine(medicine.id, medicine.taken)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Health Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Health Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Medicine Adherence</span>
                <span className="font-medium">{adherenceRate}%</span>
              </div>
              <Progress value={adherenceRate} className="h-2" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-accent" />
                <p className="text-2xl font-bold">{takenMedicines}</p>
                <p className="text-xs text-muted-foreground">Medicines Taken</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <Clock className="mx-auto mb-2 h-6 w-6 text-primary" />
                <p className="text-2xl font-bold">{medicines.length - takenMedicines}</p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>

            {nextReminder && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Next Reminder</p>
                    <p className="text-sm text-muted-foreground">
                      {nextReminder.medicine_name} at {nextReminder.time}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <QuickActionButton href="/dashboard/diseases" icon={Activity} label="Add Disease" />
            <QuickActionButton href="/dashboard/medicines" icon={Pill} label="Add Medicine" />
            <QuickActionButton href="/dashboard/reminders" icon={Bell} label="Set Reminder" />
            <QuickActionButton href="/dashboard/reports" icon={FileText} label="Upload Report" />
          </div>
        </CardContent>
      </Card>

      {/* Health Tips */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Health Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <HealthTip title="Stay Hydrated" description="Drink at least 8 glasses of water daily to help your body absorb medications effectively." />
            <HealthTip title="Consistent Timing" description="Take your medications at the same time each day to maintain steady drug levels." />
            <HealthTip title="Follow Instructions" description="Always follow your doctor's instructions about taking medicines with or without food." />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatsCard({ title, value, icon: Icon, href, color, bgColor }: { title: string; value: string; icon: React.ElementType; href: string; color: string; bgColor: string }) {
  return (
    <Link href={href}>
      <Card className="transition-all hover:shadow-md">
        <CardContent className="flex items-center gap-4 p-6">
          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${bgColor}`}>
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{title}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function MedicineItem({ medicine, onToggle }: { medicine: Medicine; onToggle: () => void }) {
  const taken = !!medicine.taken
  return (
    <div className={`flex items-center justify-between rounded-lg border p-3 transition-colors ${
      taken ? "border-accent/30 bg-accent/10" : "border-border"
    }`}>
      <div className="flex items-center gap-3">
        <button
          onClick={onToggle}
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
            taken ? "border-accent bg-accent text-accent-foreground" : "border-muted-foreground/30"
          }`}
        >
          {taken && <CheckCircle2 className="h-4 w-4" />}
        </button>
        <div>
          <p className={`font-medium ${taken ? "line-through opacity-60" : ""}`}>{medicine.name}</p>
          <p className="text-xs text-muted-foreground">{medicine.dosage} - {medicine.timing}</p>
        </div>
      </div>
      <span className="text-sm text-muted-foreground">{medicine.time}</span>
    </div>
  )
}

function QuickActionButton({ href, icon: Icon, label }: { href: string; icon: React.ElementType; label: string }) {
  return (
    <Link href={href}>
      <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </Button>
    </Link>
  )
}

function HealthTip({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-4">
      <h4 className="mb-1 font-medium">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
