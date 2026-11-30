"use client"

import Link from "next/link"
import { Pill, Mail, Phone, MapPin } from "lucide-react"

export function Footer() {
  return (
    <footer id="contact" className="border-t border-border bg-muted/30 px-4 py-12">
      <div className="container mx-auto">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Pill className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">MediCare Reminder</span>
            </Link>
            <p className="mb-6 max-w-sm text-muted-foreground">
              Your trusted companion for managing medications and health conditions. 
              Never miss a dose again with our intelligent reminder system.
            </p>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>support@medicarereminder.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+91 1800-123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>Mumbai, India</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#features" className="transition-colors hover:text-foreground">Features</Link></li>
              <li><Link href="#testimonials" className="transition-colors hover:text-foreground">Testimonials</Link></li>
              <li><Link href="/login" className="transition-colors hover:text-foreground">Login</Link></li>
              <li><Link href="/register" className="transition-colors hover:text-foreground">Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-foreground">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#" className="transition-colors hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="#" className="transition-colors hover:text-foreground">Terms of Service</Link></li>
              <li><Link href="#" className="transition-colors hover:text-foreground">Cookie Policy</Link></li>
              <li><Link href="#" className="transition-colors hover:text-foreground">HIPAA Compliance</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} MediCare Reminder. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
