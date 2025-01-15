"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"

export function CtaSection() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission here
    console.log("Sign up with:", email, password)
  }

  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <MaxWidthWrapper>
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Take Control of Finances?</h2>
          <p className="mb-8 text-primary-foreground/80">Join thousands of users who have taken control of their financial future with PennyPlan.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="sr-only">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-primary-foreground text-primary"
              />
            </div>
            <div>
              <Label htmlFor="password" className="sr-only">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-primary-foreground text-primary"
              />
            </div>
            <Button type="submit" size="lg" className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
              Start Your Financial Journey
            </Button>
          </form>
        </div>
      </div>
      </MaxWidthWrapper>
    </section>
  )
}

