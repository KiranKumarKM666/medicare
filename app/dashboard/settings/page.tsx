"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { User, Bell, Moon, Phone, Save, LogOut, Trash2 } from "lucide-react"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { api, clearToken } from "@/lib/api-client"

interface UserProfile { name: string; phone: string; age: string }

export default function SettingsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile>({ name: "", phone: "", age: "" })
  const [notifications, setNotifications] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    api.get<{ user: UserProfile }>("/api/auth/me")
      .then(data => setProfile(data.user))
      .catch(() => {})
    setIsDarkMode(document.documentElement.classList.contains("dark"))
  }, [])

  const handleSaveProfile = async () => {
    try {
      await api.put("/api/auth/me", { name: profile.name, age: profile.age })
      localStorage.setItem("medicare_user", JSON.stringify({ ...profile, isLoggedIn: true }))
      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 2000)
    } catch {}
  }

  const toggleDarkMode = () => { setIsDarkMode(!isDarkMode); document.documentElement.classList.toggle("dark") }

  const handleLogout = () => { clearToken(); router.push("/") }

  const handleDeleteAccount = async () => {
    try {
      await api.delete("/api/auth/me")
    } catch {}
    clearToken()
    router.push("/")
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-muted-foreground">Manage your account and preferences</p></div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Profile Information</CardTitle><CardDescription>Update your personal details</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Enter your name" /></div>
            <div className="space-y-2"><Label>Phone Number</Label><div className="relative"><Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={profile.phone} disabled placeholder="Phone number" className="pl-10" /></div></div>
            <div className="space-y-2"><Label>Age</Label><Input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })} placeholder="Enter your age" min={1} max={120} /></div>
            <Button onClick={handleSaveProfile} className="w-full"><Save className="mr-2 h-4 w-4" />{isSaved ? "Saved!" : "Save Changes"}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" />Preferences</CardTitle><CardDescription>Customize your app experience</CardDescription></CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between"><div className="space-y-1"><Label>Push Notifications</Label><p className="text-sm text-muted-foreground">Receive reminder notifications</p></div><Switch checked={notifications} onCheckedChange={setNotifications} /></div>
            <div className="flex items-center justify-between"><div className="space-y-1"><Label className="flex items-center gap-2"><Moon className="h-4 w-4" />Dark Mode</Label><p className="text-sm text-muted-foreground">Toggle dark theme</p></div><Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} /></div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Account</CardTitle><CardDescription>Manage your account settings</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button variant="outline" onClick={handleLogout}><LogOut className="mr-2 h-4 w-4" />Logout</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" />Delete Account</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. This will permanently delete your account and remove all your data including diseases, medicines, reminders, and reports.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete Account</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
