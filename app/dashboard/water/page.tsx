"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Droplets, Plus, Minus, RotateCcw, Trophy, Target } from "lucide-react"
import { api } from "@/lib/api-client"

const DAILY_GOAL = 8
const GLASS_SIZE = 250

export default function WaterIntakePage() {
  const [glasses, setGlasses] = useState(0)
  const [history, setHistory] = useState<{ date: string; glasses: number }[]>([])

  useEffect(() => {
    api.get<{ records: { date: string; glasses: number }[] }>("/api/water?days=7")
      .then(data => {
        setHistory(data.records)
        const today = new Date().toISOString().split("T")[0]
        const todayData = data.records.find(r => r.date === today)
        if (todayData) setGlasses(todayData.glasses)
      })
      .catch(() => {})
  }, [])

  const saveWaterIntake = async (newGlasses: number) => {
    const today = new Date().toISOString().split("T")[0]
    setGlasses(newGlasses)

    // Update local history
    setHistory(prev => {
      const updated = [...prev]
      const idx = updated.findIndex(r => r.date === today)
      if (idx >= 0) updated[idx] = { date: today, glasses: newGlasses }
      else updated.unshift({ date: today, glasses: newGlasses })
      return updated.slice(0, 7)
    })

    try {
      await api.post("/api/water", { date: today, glasses: newGlasses })
    } catch {}
  }

  const addGlass = () => { if (glasses < 12) saveWaterIntake(glasses + 1) }
  const removeGlass = () => { if (glasses > 0) saveWaterIntake(glasses - 1) }
  const resetToday = () => { saveWaterIntake(0) }

  const progress = Math.min((glasses / DAILY_GOAL) * 100, 100)
  const totalMl = glasses * GLASS_SIZE

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Water Intake</h1><p className="text-muted-foreground">Track your daily water consumption</p></div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Droplets className="h-5 w-5 text-primary" />Today&apos;s Intake</CardTitle>
            <CardDescription>Goal: {DAILY_GOAL} glasses ({DAILY_GOAL * GLASS_SIZE}ml)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
              <svg className="absolute h-full w-full -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="none" className="text-muted" />
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="none" strokeDasharray={553} strokeDashoffset={553 - (553 * progress) / 100} strokeLinecap="round" className="text-primary transition-all duration-500" />
              </svg>
              <div className="z-10 text-center"><p className="text-4xl font-bold text-primary">{glasses}</p><p className="text-sm text-muted-foreground">of {DAILY_GOAL} glasses</p></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-muted/50 p-4 text-center"><p className="text-2xl font-bold text-primary">{totalMl}ml</p><p className="text-xs text-muted-foreground">Water consumed</p></div>
              <div className="rounded-lg bg-muted/50 p-4 text-center"><p className="text-2xl font-bold">{Math.max(0, (DAILY_GOAL - glasses) * GLASS_SIZE)}ml</p><p className="text-xs text-muted-foreground">Remaining</p></div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" onClick={removeGlass} disabled={glasses === 0}><Minus className="h-5 w-5" /></Button>
              <Button size="lg" className="h-16 w-16 rounded-full" onClick={addGlass} disabled={glasses >= 12}><Plus className="h-6 w-6" /></Button>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" onClick={resetToday}><RotateCcw className="h-5 w-5" /></Button>
            </div>
            {glasses >= DAILY_GOAL && (
              <div className="flex items-center justify-center gap-2 rounded-lg bg-primary/10 p-4"><Trophy className="h-5 w-5 text-primary" /><span className="font-medium text-primary">Goal achieved! Great job!</span></div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-primary" />Weekly Progress</CardTitle></CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="py-4 text-center text-muted-foreground">No history yet. Start tracking today!</p>
              ) : (
                <div className="space-y-3">
                  {history.slice().reverse().map((day, index) => {
                    const dayProgress = (day.glasses / DAILY_GOAL) * 100
                    const today = new Date().toISOString().split("T")[0]
                    const isToday = day.date === today
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className={isToday ? "font-medium" : "text-muted-foreground"}>
                            {isToday ? "Today" : new Date(day.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                          </span>
                          <span className="text-muted-foreground">{day.glasses}/{DAILY_GOAL}</span>
                        </div>
                        <Progress value={Math.min(dayProgress, 100)} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Hydration Tips</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><Droplets className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Start your day with a glass of water to kickstart your metabolism.</span></li>
                <li className="flex items-start gap-2"><Droplets className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Drink water before meals to help with digestion and portion control.</span></li>
                <li className="flex items-start gap-2"><Droplets className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Keep a water bottle with you as a reminder to drink throughout the day.</span></li>
                <li className="flex items-start gap-2"><Droplets className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Set reminders on your phone to drink water regularly.</span></li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
