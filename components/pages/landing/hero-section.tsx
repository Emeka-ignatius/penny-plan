import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { styleText } from "util"

export const bgStyleNativeCss = "transform:translateY(-350px) rotate(-45deg);width:560px;height:1380px;background:radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(0, 0%, 85%, .08) 0, hsla(0, 0%, 55%, .02) 50%, hsla(0, 0%, 45%, 0) 80%)"
export function HeroSection() {

  return (
    <section  className={`relative  bg-gradient-to-r from-primary to-primary-foreground py-20 text-primary-foreground overflow-hidden`}>
      <MaxWidthWrapper>
      <div className="container  mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Take Control of Your Finances
            </h1>
            <p className="text-xl mb-8 text-primary-foreground/80">
              {`Effortlessly track expenses, create smart budgets, and achieve your financial goals with PennyPlan.`}
            </p>
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Link href='/onboarding'>
              Start Your Journey
              </Link>
            </Button>
          </div>
          <div className="md:w-1/2 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-foreground/20 to-transparent rounded-lg"></div>
            <Image
              src="/dashboard.png"
              alt="Penny Plan Dashboard Preview"
              width={600}
              height={400}
              className="rounded-lg shadow-xl"
            />
          </div>
        </div>
      </div>
      </MaxWidthWrapper>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/10"></div>
    </section>
  )
}

