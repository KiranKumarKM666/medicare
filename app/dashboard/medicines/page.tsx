"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Pill, Plus, Trash2, Clock, Info, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { api } from "@/lib/api-client"

interface Medicine {
  id: string
  name: string
  dosage: string
  time: string
  timing: string
  food_timing: string
  taken: number
  added_at: string
}

const timeSlots = [
  "6:00 AM","7:00 AM","8:00 AM","9:00 AM","10:00 AM","11:00 AM",
  "12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM",
  "6:00 PM","7:00 PM","8:00 PM","9:00 PM","10:00 PM"
]

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({ name: "", dosage: "", time: "", timing: "", foodTiming: "" })

  useEffect(() => {
    api.get<{ medicines: Medicine[] }>("/api/medicines")
      .then(data => setMedicines(data.medicines))
      .catch(() => {})
  }, [])

  const handleAddMedicine = async () => {
    if (!formData.name.trim() || !formData.dosage.trim() || !formData.time || !formData.timing) return
    try {
      const data = await api.post<{ medicine: Medicine }>("/api/medicines", formData)
      setMedicines(prev => [data.medicine, ...prev])
      setFormData({ name: "", dosage: "", time: "", timing: "", foodTiming: "" })
      setIsDialogOpen(false)
    } catch {}
  }

  const handleDeleteMedicine = async (id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id))
    try {
      await api.delete(`/api/medicines?id=${id}`)
    } catch {}
  }

  const handleToggleTaken = async (id: string) => {
    const med = medicines.find(m => m.id === id)
    if (!med) return
    const newTaken = !med.taken
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, taken: newTaken ? 1 : 0 } : m))
    try {
      await api.patch("/api/medicines", { id, taken: newTaken })
    } catch {}
  }

  const groupedMedicines = {
    morning: medicines.filter(m => ["6:00 AM","7:00 AM","8:00 AM","9:00 AM","10:00 AM","11:00 AM"].includes(m.time)),
    afternoon: medicines.filter(m => ["12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM"].includes(m.time)),
    evening: medicines.filter(m => ["5:00 PM","6:00 PM","7:00 PM","8:00 PM","9:00 PM","10:00 PM"].includes(m.time))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Medicines</h1>
          <p className="text-muted-foreground">Manage your daily medications</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Medicine</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Medicine</DialogTitle>
              <DialogDescription>Enter your medicine details to track and get reminders.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Medicine Name</Label>
                <Input placeholder="e.g., Metformin" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Dosage</Label>
                <Input placeholder="e.g., 500mg" value={formData.dosage} onChange={(e) => setFormData({ ...formData, dosage: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                    <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                    <SelectContent>{timeSlots.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>When</Label>
                  <Select value={formData.timing} onValueChange={(v) => setFormData({ ...formData, timing: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morning">Morning</SelectItem>
                      <SelectItem value="Afternoon">Afternoon</SelectItem>
                      <SelectItem value="Evening">Evening</SelectItem>
                      <SelectItem value="Night">Night</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Food Timing</Label>
                <Select value={formData.foodTiming} onValueChange={(v) => setFormData({ ...formData, foodTiming: v })}>
                  <SelectTrigger><SelectValue placeholder="Select when to take" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Before Food">Before Food</SelectItem>
                    <SelectItem value="After Food">After Food</SelectItem>
                    <SelectItem value="With Food">With Food</SelectItem>
                    <SelectItem value="Any Time">Any Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddMedicine} className="w-full" disabled={!formData.name || !formData.dosage || !formData.time || !formData.timing}>Add Medicine</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {medicines.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Pill className="mb-4 h-16 w-16 text-muted-foreground/30" />
            <h3 className="mb-2 text-lg font-semibold">No medicines added</h3>
            <p className="mb-4 text-center text-muted-foreground">Add your medicines to track them and receive reminders.</p>
            <Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Your First Medicine</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedMedicines).map(([period, meds]) => {
            if (meds.length === 0) return null
            return (
              <div key={period}>
                <h2 className="mb-4 text-lg font-semibold capitalize">{period}</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {meds.map((medicine) => (
                    <MedicineCard key={medicine.id} medicine={medicine} onToggle={() => handleToggleTaken(medicine.id)} onDelete={() => handleDeleteMedicine(medicine.id)} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MedicineCard({ medicine, onToggle, onDelete }: { medicine: Medicine; onToggle: () => void; onDelete: () => void }) {
  const taken = !!medicine.taken
  return (
    <Card className={`group relative transition-all ${taken ? "border-accent/50 bg-accent/5" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onToggle} className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${taken ? "bg-accent text-accent-foreground" : "bg-primary/10"}`}>
              {taken ? <CheckCircle2 className="h-5 w-5" /> : <Pill className="h-5 w-5 text-primary" />}
            </button>
            <div>
              <CardTitle className={`text-base ${taken ? "line-through opacity-60" : ""}`}>{medicine.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
            </div>
          </div>
          <div className="flex gap-1">
            <Link href={`/dashboard/medicine-info?name=${encodeURIComponent(medicine.name)}`}>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Info className="h-4 w-4" /></Button>
            </Link>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100" onClick={onDelete}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" /><span>{medicine.time}</span>
          </div>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{medicine.food_timing || medicine.timing}</span>
        </div>
      </CardContent>
    </Card>
  )
}
