"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Bell, Plus, Trash2, Clock, MessageSquare, Volume2 } from "lucide-react"
import { api } from "@/lib/api-client"

interface Medicine { id: string; name: string; dosage: string; time: string }

interface Reminder {
  id: string
  medicine_id: string
  medicine_name: string
  medicine_dosage: string
  time: string
  enabled: number
  whatsapp_enabled: number
  notification_enabled: number
}

const timeSlots = [
  "6:00 AM","7:00 AM","8:00 AM","9:00 AM","10:00 AM","11:00 AM",
  "12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM",
  "6:00 PM","7:00 PM","8:00 PM","9:00 PM","10:00 PM"
]

export default function RemindersPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default")
  const [formData, setFormData] = useState({ medicineId: "", time: "", whatsappEnabled: false, notificationEnabled: true })

  useEffect(() => {
    Promise.all([
      api.get<{ medicines: Medicine[] }>("/api/medicines").catch(() => ({ medicines: [] })),
      api.get<{ reminders: Reminder[] }>("/api/reminders").catch(() => ({ reminders: [] })),
    ]).then(([m, r]) => {
      setMedicines(m.medicines)
      setReminders(r.reminders)
    })
    if ("Notification" in window) setNotificationPermission(Notification.permission)
  }, [])

  useEffect(() => {
    const checkReminders = () => {
      const now = new Date()
      const currentTime = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
      reminders.forEach(reminder => {
        if (reminder.enabled && reminder.time === currentTime) {
          if (reminder.notification_enabled && notificationPermission === "granted") {
            new Notification("MediCare Reminder", {
              body: `Time to take ${reminder.medicine_name} (${reminder.medicine_dosage})`,
              icon: "/icon.svg"
            })
          }
        }
      })
    }
    const interval = setInterval(checkReminders, 60000)
    return () => clearInterval(interval)
  }, [reminders, notificationPermission])

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
    }
  }

  const handleAddReminder = async () => {
    const medicine = medicines.find(m => m.id === formData.medicineId)
    if (!medicine || !formData.time) return
    try {
      const data = await api.post<{ reminder: Reminder }>("/api/reminders", {
        medicineId: medicine.id,
        medicineName: medicine.name,
        medicineDosage: medicine.dosage,
        time: formData.time,
        whatsappEnabled: formData.whatsappEnabled,
        notificationEnabled: formData.notificationEnabled,
      })
      setReminders(prev => [data.reminder, ...prev])
      setFormData({ medicineId: "", time: "", whatsappEnabled: false, notificationEnabled: true })
      setIsDialogOpen(false)
    } catch {}
  }

  const handleToggleReminder = async (id: string) => {
    const reminder = reminders.find(r => r.id === id)
    if (!reminder) return
    const newEnabled = !reminder.enabled
    setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled: newEnabled ? 1 : 0 } : r))
    try {
      await api.patch("/api/reminders", { id, enabled: newEnabled })
    } catch {}
  }

  const handleDeleteReminder = async (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id))
    try { await api.delete(`/api/reminders?id=${id}`) } catch {}
  }

  const sendWhatsAppReminder = (reminder: Reminder) => {
    const message = encodeURIComponent(`Reminder: Take ${reminder.medicine_name} (${reminder.medicine_dosage}) now.`)
    window.open(`https://wa.me/?text=${message}`, "_blank")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reminders</h1>
          <p className="text-muted-foreground">Set up medicine reminders and notifications</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={medicines.length === 0}><Plus className="mr-2 h-4 w-4" />Add Reminder</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Medicine Reminder</DialogTitle>
              <DialogDescription>Choose a medicine and set the time for your reminder.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Select Medicine</Label>
                <Select value={formData.medicineId} onValueChange={(v) => setFormData({ ...formData, medicineId: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose a medicine" /></SelectTrigger>
                  <SelectContent>{medicines.map(m => <SelectItem key={m.id} value={m.id}>{m.name} ({m.dosage})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reminder Time</Label>
                <Select value={formData.time} onValueChange={(v) => setFormData({ ...formData, time: v })}>
                  <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                  <SelectContent>{timeSlots.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Volume2 className="h-4 w-4 text-muted-foreground" /><Label>Browser Notification</Label></div>
                  <Switch checked={formData.notificationEnabled} onCheckedChange={(v) => setFormData({ ...formData, notificationEnabled: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-muted-foreground" /><Label>WhatsApp Alert</Label></div>
                  <Switch checked={formData.whatsappEnabled} onCheckedChange={(v) => setFormData({ ...formData, whatsappEnabled: v })} />
                </div>
              </div>
              <Button onClick={handleAddReminder} className="w-full" disabled={!formData.medicineId || !formData.time}>Set Reminder</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {notificationPermission !== "granted" && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-primary" />
              <div><p className="font-medium">Enable Notifications</p><p className="text-sm text-muted-foreground">Get browser notifications for your reminders</p></div>
            </div>
            <Button onClick={requestNotificationPermission}>Enable</Button>
          </CardContent>
        </Card>
      )}

      {medicines.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-16">
          <Bell className="mb-4 h-16 w-16 text-muted-foreground/30" />
          <h3 className="mb-2 text-lg font-semibold">No medicines to remind</h3>
          <p className="mb-4 text-center text-muted-foreground">Add medicines first, then you can set up reminders for them.</p>
          <Button variant="outline" asChild><a href="/dashboard/medicines">Add Medicines</a></Button>
        </CardContent></Card>
      ) : reminders.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-16">
          <Bell className="mb-4 h-16 w-16 text-muted-foreground/30" />
          <h3 className="mb-2 text-lg font-semibold">No reminders set</h3>
          <p className="mb-4 text-center text-muted-foreground">Set up reminders to never miss your medicine.</p>
          <Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Set Your First Reminder</Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reminders.map((reminder) => (
            <Card key={reminder.id} className={`group relative transition-all ${!reminder.enabled ? "opacity-60" : ""}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${reminder.enabled ? "bg-primary/10" : "bg-muted"}`}>
                      <Bell className={`h-5 w-5 ${reminder.enabled ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{reminder.medicine_name}</CardTitle>
                      <CardDescription>{reminder.medicine_dosage}</CardDescription>
                    </div>
                  </div>
                  <Switch checked={!!reminder.enabled} onCheckedChange={() => handleToggleReminder(reminder.id)} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-muted-foreground" /><span className="font-medium">{reminder.time}</span></div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Volume2 className={`h-4 w-4 ${reminder.notification_enabled ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground">{reminder.notification_enabled ? "On" : "Off"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageSquare className={`h-4 w-4 ${reminder.whatsapp_enabled ? "text-accent" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground">{reminder.whatsapp_enabled ? "On" : "Off"}</span>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  {reminder.whatsapp_enabled ? (
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => sendWhatsAppReminder(reminder)}>
                      <MessageSquare className="mr-2 h-4 w-4" />Send Now
                    </Button>
                  ) : null}
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteReminder(reminder.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
