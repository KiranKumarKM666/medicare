"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { FileText, Plus, Trash2, Upload, File, Image, Eye, Download, Calendar } from "lucide-react"
import { api } from "@/lib/api-client"

interface Report {
  id: string; name: string; type: string; date: string
  file_data: string; file_type: string; uploaded_at: string
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [previewReport, setPreviewReport] = useState<Report | null>(null)
  const [formData, setFormData] = useState({ name: "", type: "Lab Report", date: "", fileData: "", fileType: "" })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api.get<{ reports: Report[] }>("/api/reports")
      .then(data => setReports(data.reports))
      .catch(() => {})
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => { setFormData({ ...formData, fileData: reader.result as string, fileType: file.type }) }
      reader.readAsDataURL(file)
    }
  }

  const handleUpload = async () => {
    if (!formData.name || !formData.fileData) return
    try {
      const data = await api.post<{ report: Report }>("/api/reports", formData)
      setReports(prev => [data.report, ...prev])
      setFormData({ name: "", type: "Lab Report", date: "", fileData: "", fileType: "" })
      setIsDialogOpen(false)
    } catch {}
  }

  const handleDelete = async (id: string) => {
    setReports(prev => prev.filter(r => r.id !== id))
    try { await api.delete(`/api/reports?id=${id}`) } catch {}
  }

  const isImage = (type: string) => type.startsWith("image/")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Medical Reports</h1><p className="text-muted-foreground">Upload and manage your medical documents</p></div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Upload Report</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Upload Medical Report</DialogTitle><DialogDescription>Upload your lab reports, prescriptions, or other medical documents.</DialogDescription></DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2"><Label>Report Name</Label><Input placeholder="e.g., Blood Test Report" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Report Type</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                    <option value="Lab Report">Lab Report</option><option value="Prescription">Prescription</option><option value="X-Ray">X-Ray</option><option value="MRI/CT Scan">MRI/CT Scan</option><option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-2"><Label>Report Date</Label><Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Upload File</Label>
                <div className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50" onClick={() => fileInputRef.current?.click()}>
                  {formData.fileData ? (
                    <div className="text-center">
                      {isImage(formData.fileType) ? <img src={formData.fileData} alt="Preview" className="mx-auto mb-2 max-h-32 rounded-lg object-contain" /> : <File className="mx-auto mb-2 h-12 w-12 text-primary" />}
                      <p className="text-sm text-muted-foreground">File selected</p>
                    </div>
                  ) : (<><Upload className="mb-2 h-8 w-8 text-muted-foreground" /><p className="text-sm text-muted-foreground">Click to upload PDF or Image</p><p className="text-xs text-muted-foreground/60">Max file size: 5MB</p></>)}
                </div>
                <input ref={fileInputRef} type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileChange} />
              </div>
              <Button onClick={handleUpload} className="w-full" disabled={!formData.name || !formData.fileData}>Upload Report</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {reports.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-16">
          <FileText className="mb-4 h-16 w-16 text-muted-foreground/30" /><h3 className="mb-2 text-lg font-semibold">No reports uploaded</h3>
          <p className="mb-4 text-center text-muted-foreground">Upload your medical reports to keep them organized and accessible.</p>
          <Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Upload Your First Report</Button>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Card key={report.id} className="group relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">{isImage(report.file_type) ? <Image className="h-5 w-5 text-primary" /> : <FileText className="h-5 w-5 text-primary" />}</div>
                    <div><CardTitle className="text-base">{report.name}</CardTitle><p className="text-sm text-muted-foreground">{report.type}</p></div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><Calendar className="h-3 w-3" /><span>{new Date(report.date).toLocaleDateString()}</span></div>
                {isImage(report.file_type) && <div className="mb-4 overflow-hidden rounded-lg"><img src={report.file_data} alt={report.name} className="h-32 w-full object-cover" /></div>}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setPreviewReport(report)}><Eye className="mr-2 h-4 w-4" />View</Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(report.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!previewReport} onOpenChange={() => setPreviewReport(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>{previewReport?.name}</DialogTitle><DialogDescription>{previewReport?.type} - {previewReport?.date && new Date(previewReport.date).toLocaleDateString()}</DialogDescription></DialogHeader>
          <div className="mt-4">
            {previewReport && isImage(previewReport.file_type) ? (
              <img src={previewReport.file_data} alt={previewReport.name} className="max-h-[60vh] w-full rounded-lg object-contain" />
            ) : previewReport?.file_type === "application/pdf" ? (
              <iframe src={previewReport.file_data} className="h-[60vh] w-full rounded-lg" title={previewReport.name} />
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <File className="mb-4 h-16 w-16 text-muted-foreground" /><p className="text-muted-foreground">Preview not available</p>
                <a href={previewReport?.file_data} download={previewReport?.name} className="mt-4"><Button><Download className="mr-2 h-4 w-4" />Download File</Button></a>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
