"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Pill, Calendar as CalendarIcon } from "lucide-react"
import { api } from "@/lib/api-client"

interface Medicine { id: string; name: string; dosage: string; time: string; timing: string }

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    api.get<{ medicines: Medicine[] }>("/api/medicines")
      .then(data => setMedicines(data.medicines))
      .catch(() => {})
  }, [])

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"]
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))

  const isToday = (day: number) => {
    const today = new Date()
    return day === today.getDate() && currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear()
  }

  const isSelected = (day: number) => {
    if (!selectedDate) return false
    return day === selectedDate.getDate() && currentDate.getMonth() === selectedDate.getMonth() && currentDate.getFullYear() === selectedDate.getFullYear()
  }

  const handleDateClick = (day: number) => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))

  const groupedMedicines = {
    Morning: medicines.filter(m => m.timing === "Morning"),
    Afternoon: medicines.filter(m => m.timing === "Afternoon"),
    Evening: medicines.filter(m => m.timing === "Evening"),
    Night: medicines.filter(m => m.timing === "Night")
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Medicine Calendar</h1><p className="text-muted-foreground">View your daily medicine schedule</p></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><CalendarIcon className="h-5 w-5 text-primary" />{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</CardTitle>
            <div className="flex gap-2"><Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button></div>
          </CardHeader>
          <CardContent>
            <div className="mb-2 grid grid-cols-7 gap-1">{dayNames.map(d => <div key={d} className="py-2 text-center text-sm font-medium text-muted-foreground">{d}</div>)}</div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`e-${i}`} className="aspect-square" />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                return (
                  <button key={day} onClick={() => handleDateClick(day)} className={`relative aspect-square rounded-lg text-sm font-medium transition-colors ${isSelected(day) ? "bg-primary text-primary-foreground" : isToday(day) ? "bg-primary/20 text-primary" : "hover:bg-muted"}`}>
                    {day}
                    {medicines.length > 0 && <span className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${isSelected(day) ? "bg-primary-foreground" : "bg-primary"}`} />}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{selectedDate ? selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Today's Schedule"}</CardTitle></CardHeader>
          <CardContent>
            {medicines.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Pill className="mb-4 h-12 w-12 text-muted-foreground/30" /><p className="text-muted-foreground">No medicines scheduled</p>
                <Button variant="link" asChild className="mt-2"><a href="/dashboard/medicines">Add medicines</a></Button>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedMedicines).map(([period, meds]) => {
                  if (meds.length === 0) return null
                  return (
                    <div key={period}>
                      <h4 className="mb-2 text-sm font-medium text-muted-foreground">{period}</h4>
                      <div className="space-y-2">
                        {meds.map(m => (
                          <div key={m.id} className="flex items-center gap-3 rounded-lg border p-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10"><Pill className="h-4 w-4 text-primary" /></div>
                            <div className="flex-1"><p className="text-sm font-medium">{m.name}</p><p className="text-xs text-muted-foreground">{m.dosage} - {m.time}</p></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
