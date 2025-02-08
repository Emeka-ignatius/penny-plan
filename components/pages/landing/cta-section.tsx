"use client"

import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Button } from "@/components/ui/button"

export function CtaSection() { 
  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <MaxWidthWrapper>
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Take Control of Finances?</h2>
          <p className="mb-8 text-primary-foreground/80">Join thousands of users who have taken control of their financial future with PennyPlan.</p>
          
            <Button type="submit" size="lg" className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
              Start Your Financial Journey
            </Button>
        </div>
      </div>
      </MaxWidthWrapper>
    </section>
  )
}

