import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, PieChart, Target, TrendingUp } from 'lucide-react'

const features = [
  {
    title: "Smart Expense Tracking",
    description: "Effortlessly log and categorize your daily expenses.",
    icon: DollarSign,
  },
  {
    title: "Intelligent Budgeting",
    description: "Create dynamic budgets that adapt to your spending habits and financial goals.",
    icon: PieChart,
  },
  {
    title: "Actionable Insights",
    description: "Gain valuable insights with interactive charts and personalized recommendations.",
    icon: TrendingUp,
  },
  {
    title: "Goal-Driven Planning",
    description: "Set, track, and achieve your financial goals with guided milestones and progress tracking.",
    icon: Target,
  },
]

export function FeaturesSection() {
  return (
    <section className="py-20 bg-muted/50">
      <MaxWidthWrapper>
        <div className=" px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-primary">
            Powerful Features for Financial Success
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="bg-card hover:bg-card/90 transition-colors duration-300"
              >
                <CardHeader>
                  <feature.icon className="h-10  w-10 dark:bg-[#C2410C] rounded-full shadow-md px-2 py-2 text-primary mb-4" />
                  <CardTitle className="text-xl text-primary">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-card-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
}

