"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calculator, Info, Scale, Ruler } from "lucide-react"

interface BMIResult {
  bmi: number
  category: string
  description: string
  color: string
}

export default function BMIPage() {
  const [weight, setWeight] = useState("")
  const [height, setHeight] = useState("")
  const [result, setResult] = useState<BMIResult | null>(null)

  const calculateBMI = () => {
    const w = parseFloat(weight)
    const h = parseFloat(height) / 100 // Convert cm to meters

    if (!w || !h || w <= 0 || h <= 0) return

    const bmi = w / (h * h)
    let category = ""
    let description = ""
    let color = ""

    if (bmi < 18.5) {
      category = "Underweight"
      description = "You may need to gain some weight. Consult a healthcare professional for personalized advice."
      color = "text-blue-500"
    } else if (bmi < 25) {
      category = "Normal Weight"
      description = "Great job! You're at a healthy weight. Maintain your current lifestyle."
      color = "text-green-500"
    } else if (bmi < 30) {
      category = "Overweight"
      description = "Consider making lifestyle changes. Regular exercise and a balanced diet can help."
      color = "text-yellow-500"
    } else {
      category = "Obese"
      description = "It's recommended to consult a healthcare professional for a personalized weight management plan."
      color = "text-red-500"
    }

    setResult({ bmi: Math.round(bmi * 10) / 10, category, description, color })
  }

  const resetCalculator = () => {
    setWeight("")
    setHeight("")
    setResult(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">BMI Calculator</h1>
        <p className="text-muted-foreground">Calculate your Body Mass Index</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Calculate Your BMI
            </CardTitle>
            <CardDescription>
              Enter your weight and height to calculate your BMI
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Scale className="h-4 w-4" />
                Weight (kg)
              </Label>
              <Input
                type="number"
                placeholder="e.g., 70"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                min={1}
                max={500}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Ruler className="h-4 w-4" />
                Height (cm)
              </Label>
              <Input
                type="number"
                placeholder="e.g., 175"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                min={50}
                max={300}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                onClick={calculateBMI} 
                className="flex-1"
                disabled={!weight || !height}
              >
                Calculate BMI
              </Button>
              <Button variant="outline" onClick={resetCalculator}>
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {result ? (
          <Card>
            <CardHeader>
              <CardTitle>Your Result</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className={`text-6xl font-bold ${result.color}`}>{result.bmi}</p>
                <p className={`mt-2 text-xl font-semibold ${result.color}`}>{result.category}</p>
              </div>

              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm text-muted-foreground">{result.description}</p>
              </div>

              {/* BMI Scale */}
              <div className="space-y-2">
                <p className="text-sm font-medium">BMI Categories</p>
                <div className="flex h-4 overflow-hidden rounded-full">
                  <div className="w-[18.5%] bg-blue-500" title="Underweight" />
                  <div className="w-[24%] bg-green-500" title="Normal" />
                  <div className="w-[20%] bg-yellow-500" title="Overweight" />
                  <div className="flex-1 bg-red-500" title="Obese" />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>40+</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Calculator className="mb-4 h-16 w-16 text-muted-foreground/30" />
              <h3 className="mb-2 text-lg font-semibold">Enter your details</h3>
              <p className="text-center text-muted-foreground">
                Fill in your weight and height to see your BMI result.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            About BMI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="mb-2 font-medium">What is BMI?</h4>
              <p className="text-sm text-muted-foreground">
                Body Mass Index (BMI) is a measure of body fat based on height and weight. 
                It&apos;s a useful screening tool but doesn&apos;t directly measure body fat.
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-medium">BMI Categories</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><span className="text-blue-500">Underweight:</span> BMI less than 18.5</li>
                <li><span className="text-green-500">Normal:</span> BMI 18.5 to 24.9</li>
                <li><span className="text-yellow-500">Overweight:</span> BMI 25 to 29.9</li>
                <li><span className="text-red-500">Obese:</span> BMI 30 or greater</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
