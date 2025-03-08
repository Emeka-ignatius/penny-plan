import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserPlus, FileSpreadsheet, TrendingUp, TargetIcon } from 'lucide-react'
import Link from "next/link";

const steps = [
  {
    title: "Create Your Account",
    description: "Sign up in seconds and personalize your financial dashboard.",
    icon: UserPlus,
  },
  {
    title: "Create a budget / goal",
    description: "Easily access the goals page on your personalised dashboard to create your first goal/budget.",
    icon: TargetIcon,
  },
  {
    title: "Log Every Expense",
    description: "Now you've created a budget now it's time to easily log expenses and income with our intuitive interface.",
    icon: FileSpreadsheet,
  },
  {
    title: "Achieve Your Goals",
    description: "Watch your financial health improve as you reach your targets .",
    icon: TrendingUp,
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-20 bg-muted/50">
      <MaxWidthWrapper>
        <div className=" px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-primary">
            Your Path to Financial Freedom
          </h2>
          <div className="flex flex-col md:flex-row justify-between items-start pb-8 md:items-stretch space-y-8 md:space-y-0 md:space-x-4">
            {steps.map((step, index) => (
              <Card
                key={step.title}
                className="w-full md:w-1/3 bg-card hover:bg-card/90 transition-colors duration-300 flex flex-col"
              >
                <CardHeader>
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#C2410C] text-white mb-4 text-2xl font-bold">
                    {index + 1}
                  </div>
                  <CardTitle className="flex items-center text-xl text-primary">
                    <step.icon className="h-6 w-6 mr-2" />
                    {step.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-card-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
           
          </div>
          <div className="justify-center items-center mx-auto grid ">
          <Button asChild >
              <Link href='/help'>Need More Guide?</Link>
            </Button>
            </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
}

