"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Pill, AlertTriangle, RefreshCcw, Star, Info, Loader2 } from "lucide-react"

// Simulated medicine database
const medicineDatabase: Record<string, MedicineInfo> = {
  "metformin": {
    name: "Metformin",
    genericName: "Metformin Hydrochloride",
    category: "Antidiabetic",
    description: "Metformin is an oral diabetes medicine that helps control blood sugar levels. It is used together with diet and exercise to improve blood sugar control in adults with type 2 diabetes mellitus.",
    uses: [
      "Treatment of Type 2 Diabetes",
      "Helps lower blood glucose levels",
      "Improves insulin sensitivity",
      "May help with weight management"
    ],
    sideEffects: [
      "Nausea or vomiting",
      "Diarrhea",
      "Stomach pain",
      "Loss of appetite",
      "Metallic taste in mouth"
    ],
    dosage: "Usually 500mg to 2000mg daily, taken with meals",
    alternatives: [
      { name: "Glucophage", similarity: 100 },
      { name: "Riomet", similarity: 100 },
      { name: "Glumetza", similarity: 95 },
      { name: "Fortamet", similarity: 90 }
    ],
    warnings: [
      "May cause lactic acidosis in rare cases",
      "Not recommended for patients with kidney disease",
      "Avoid excessive alcohol consumption"
    ]
  },
  "lisinopril": {
    name: "Lisinopril",
    genericName: "Lisinopril",
    category: "ACE Inhibitor",
    description: "Lisinopril is an ACE inhibitor used to treat high blood pressure (hypertension) and heart failure. It works by relaxing blood vessels so blood can flow more easily.",
    uses: [
      "Treatment of high blood pressure",
      "Heart failure management",
      "Improves survival after heart attack",
      "Diabetic kidney disease prevention"
    ],
    sideEffects: [
      "Dry cough",
      "Dizziness",
      "Headache",
      "Fatigue",
      "Nausea"
    ],
    dosage: "Usually 10mg to 40mg once daily",
    alternatives: [
      { name: "Enalapril", similarity: 90 },
      { name: "Ramipril", similarity: 85 },
      { name: "Captopril", similarity: 80 },
      { name: "Benazepril", similarity: 85 }
    ],
    warnings: [
      "May cause hyperkalemia (high potassium)",
      "Not safe during pregnancy",
      "Can cause angioedema in rare cases"
    ]
  },
  "atorvastatin": {
    name: "Atorvastatin",
    genericName: "Atorvastatin Calcium",
    category: "Statin",
    description: "Atorvastatin is used along with a proper diet to help lower cholesterol and fats in the blood. It belongs to a group of drugs known as statins.",
    uses: [
      "Lowers LDL (bad) cholesterol",
      "Raises HDL (good) cholesterol",
      "Reduces triglycerides",
      "Prevents cardiovascular disease"
    ],
    sideEffects: [
      "Muscle pain or weakness",
      "Joint pain",
      "Diarrhea",
      "Nausea",
      "Memory problems (rare)"
    ],
    dosage: "Usually 10mg to 80mg once daily",
    alternatives: [
      { name: "Lipitor", similarity: 100 },
      { name: "Simvastatin", similarity: 85 },
      { name: "Rosuvastatin", similarity: 90 },
      { name: "Pravastatin", similarity: 80 }
    ],
    warnings: [
      "Report unexplained muscle pain immediately",
      "May affect liver function",
      "Avoid grapefruit while taking"
    ]
  },
  "amlodipine": {
    name: "Amlodipine",
    genericName: "Amlodipine Besylate",
    category: "Calcium Channel Blocker",
    description: "Amlodipine is used to treat high blood pressure and chest pain (angina). It works by relaxing blood vessels so the heart does not have to pump as hard.",
    uses: [
      "Treatment of high blood pressure",
      "Prevention of chest pain (angina)",
      "Coronary artery disease management"
    ],
    sideEffects: [
      "Swelling of ankles or feet",
      "Dizziness",
      "Flushing",
      "Palpitations",
      "Fatigue"
    ],
    dosage: "Usually 5mg to 10mg once daily",
    alternatives: [
      { name: "Norvasc", similarity: 100 },
      { name: "Nifedipine", similarity: 85 },
      { name: "Diltiazem", similarity: 80 },
      { name: "Felodipine", similarity: 85 }
    ],
    warnings: [
      "May cause low blood pressure",
      "Use caution with liver disease",
      "Avoid stopping suddenly"
    ]
  },
  "omeprazole": {
    name: "Omeprazole",
    genericName: "Omeprazole",
    category: "Proton Pump Inhibitor",
    description: "Omeprazole reduces the amount of acid produced in the stomach. It is used to treat gastroesophageal reflux disease (GERD) and other conditions caused by excess stomach acid.",
    uses: [
      "Treatment of GERD",
      "Healing of stomach ulcers",
      "Treatment of H. pylori infection",
      "Prevention of stomach ulcers"
    ],
    sideEffects: [
      "Headache",
      "Stomach pain",
      "Nausea",
      "Diarrhea",
      "Gas"
    ],
    dosage: "Usually 20mg to 40mg once daily before meals",
    alternatives: [
      { name: "Prilosec", similarity: 100 },
      { name: "Esomeprazole", similarity: 95 },
      { name: "Pantoprazole", similarity: 90 },
      { name: "Lansoprazole", similarity: 85 }
    ],
    warnings: [
      "Long-term use may affect bone density",
      "May reduce vitamin B12 absorption",
      "Can interact with some medications"
    ]
  }
}

interface MedicineInfo {
  name: string
  genericName: string
  category: string
  description: string
  uses: string[]
  sideEffects: string[]
  dosage: string
  alternatives: { name: string; similarity: number }[]
  warnings: string[]
}

function MedicineInfoContent() {
  const searchParams = useSearchParams()
  const initialSearch = searchParams.get("name") || ""
  
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineInfo | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (initialSearch) {
      handleSearch(initialSearch)
    }
  }, [initialSearch])

  const handleSearch = async (query: string) => {
    if (!query.trim()) return
    
    setIsSearching(true)
    setNotFound(false)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    const key = query.toLowerCase().trim()
    const medicine = medicineDatabase[key]
    
    if (medicine) {
      setSelectedMedicine(medicine)
    } else {
      setSelectedMedicine(null)
      setNotFound(true)
    }
    
    setIsSearching(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Medicine Information</h1>
        <p className="text-muted-foreground">Search for medicine details, uses, and alternatives</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search medicine (e.g., Metformin, Lisinopril, Atorvastatin)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch(searchQuery)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => handleSearch(searchQuery)} disabled={isSearching}>
              {isSearching ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              Search
            </Button>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2">
            <p className="w-full text-sm text-muted-foreground">Try searching:</p>
            {Object.keys(medicineDatabase).map((med) => (
              <Button
                key={med}
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery(med)
                  handleSearch(med)
                }}
              >
                {med.charAt(0).toUpperCase() + med.slice(1)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isSearching && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {notFound && !isSearching && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="mb-4 h-12 w-12 text-muted-foreground/30" />
            <h3 className="mb-2 text-lg font-semibold">Medicine not found</h3>
            <p className="text-center text-muted-foreground">
              We couldn&apos;t find information for &ldquo;{searchQuery}&rdquo;. Try searching for a different medicine.
            </p>
          </CardContent>
        </Card>
      )}

      {selectedMedicine && !isSearching && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <Pill className="h-6 w-6 text-primary" />
                    {selectedMedicine.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {selectedMedicine.genericName} | {selectedMedicine.category}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{selectedMedicine.description}</p>
            </CardContent>
          </Card>

          <Tabs defaultValue="uses" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="uses">Uses</TabsTrigger>
              <TabsTrigger value="side-effects">Side Effects</TabsTrigger>
              <TabsTrigger value="dosage">Dosage</TabsTrigger>
              <TabsTrigger value="alternatives">Alternatives</TabsTrigger>
            </TabsList>
            
            <TabsContent value="uses" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    Uses & Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {selectedMedicine.uses.map((use, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-primary" />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="side-effects" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Side Effects & Warnings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="mb-3 font-medium">Common Side Effects</h4>
                    <ul className="space-y-2">
                      {selectedMedicine.sideEffects.map((effect, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="mt-1.5 h-2 w-2 rounded-full bg-muted-foreground" />
                          <span className="text-muted-foreground">{effect}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-3 font-medium">Important Warnings</h4>
                    <div className="space-y-2">
                      {selectedMedicine.warnings.map((warning, index) => (
                        <div key={index} className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                          <span>{warning}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="dosage" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-primary" />
                    Dosage Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-muted p-4">
                    <p className="text-lg">{selectedMedicine.dosage}</p>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Always follow your doctor&apos;s prescription. Do not change your dosage without consulting a healthcare professional.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="alternatives" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCcw className="h-5 w-5 text-primary" />
                    Alternative Medicines
                  </CardTitle>
                  <CardDescription>
                    Similar medicines that may be prescribed as alternatives
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedMedicine.alternatives.map((alt, index) => (
                      <div key={index} className="flex items-center justify-between rounded-lg border p-3">
                        <div className="flex items-center gap-3">
                          <Pill className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium">{alt.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className={`h-4 w-4 ${alt.similarity >= 90 ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                          <span className="text-sm text-muted-foreground">{alt.similarity}% similar</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Consult your doctor before switching to any alternative medicine.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {!selectedMedicine && !isSearching && !notFound && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Search className="mb-4 h-16 w-16 text-muted-foreground/30" />
            <h3 className="mb-2 text-lg font-semibold">Search for a medicine</h3>
            <p className="text-center text-muted-foreground">
              Enter a medicine name to view its uses, side effects, dosage, and alternatives.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function MedicineInfoPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <MedicineInfoContent />
    </Suspense>
  )
}
