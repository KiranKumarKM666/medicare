"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Activity, Plus, Trash2, Calendar } from "lucide-react"
import { api } from "@/lib/api-client"

const commonDiseases = [
  "Diabetes","Hypertension (High Blood Pressure)","Thyroid Disorder","Cholesterol",
  "Asthma","Heart Disease","Arthritis","Migraine","GERD (Acid Reflux)","Anemia",
  "Kidney Disease","Liver Disease","Other"
]

interface Disease { id: string; name: string; added_at: string; notes?: string }

export default function DiseasesPage() {
  const [diseases, setDiseases] = useState<Disease[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedDisease, setSelectedDisease] = useState("")
  const [customDisease, setCustomDisease] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    api.get<{ diseases: Disease[] }>("/api/diseases")
      .then(data => setDiseases(data.diseases))
      .catch(() => {})
  }, [])

  const handleAddDisease = async () => {
    const diseaseName = selectedDisease === "Other" ? customDisease : selectedDisease
    if (!diseaseName.trim()) return
    try {
      const data = await api.post<{ disease: Disease }>("/api/diseases", { name: diseaseName, notes: notes || undefined })
      setDiseases(prev => [data.disease, ...prev])
      setSelectedDisease(""); setCustomDisease(""); setNotes("")
      setIsDialogOpen(false)
    } catch {}
  }

  const handleDeleteDisease = async (id: string) => {
    setDiseases(prev => prev.filter(d => d.id !== id))
    try { await api.delete(`/api/diseases?id=${id}`) } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Diseases</h1>
          <p className="text-muted-foreground">Track and manage your health conditions</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Add Disease</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Health Condition</DialogTitle>
              <DialogDescription>Select a condition from the list or enter a custom one.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Select Condition</Label>
                <Select value={selectedDisease} onValueChange={setSelectedDisease}>
                  <SelectTrigger><SelectValue placeholder="Choose a condition" /></SelectTrigger>
                  <SelectContent>{commonDiseases.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {selectedDisease === "Other" && (
                <div className="space-y-2">
                  <Label>Custom Condition Name</Label>
                  <Input placeholder="Enter condition name" value={customDisease} onChange={(e) => setCustomDisease(e.target.value)} />
                </div>
              )}
              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Input placeholder="Add any notes about this condition" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button onClick={handleAddDisease} className="w-full" disabled={!selectedDisease || (selectedDisease === "Other" && !customDisease.trim())}>Add Condition</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {diseases.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-16">
          <Activity className="mb-4 h-16 w-16 text-muted-foreground/30" />
          <h3 className="mb-2 text-lg font-semibold">No conditions added</h3>
          <p className="mb-4 text-center text-muted-foreground">Start tracking your health conditions to get personalized medicine suggestions.</p>
          <Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Your First Condition</Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {diseases.map((disease) => (
            <Card key={disease.id} className="group relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><Activity className="h-5 w-5 text-primary" /></div>
                    <CardTitle className="text-base">{disease.name}</CardTitle>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => handleDeleteDisease(disease.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {disease.notes && <p className="mb-2 text-sm text-muted-foreground">{disease.notes}</p>}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" /><span>Added {new Date(disease.added_at).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
