"use client"

import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function CtaSection() { 
  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <MaxWidthWrapper>
        <div className=" px-4">
          <div className="max-w-md mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Take Control of Finances?
            </h2>
            <p className="mb-8 text-primary-foreground/80">
              Join thousands of users who have taken control of their financial
              future with PennyPlan.
            </p>

            <Button
              size="lg"
              type="button"
              className=" bg-[#C2410C] text-secondary-foreground hover:bg-secondary/90"
              asChild
            >
              <Link href="/onboarding">Start Your Financial Journey</Link>
            </Button>
          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
}

