import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from 'lucide-react'
import Link from "next/link"

export function CallToAction() {
  return (
    <Card className="bg-gradient-to-r from-yellow-100 to-yellow-200 dark:from-yellow-900 dark:to-yellow-800">
      <CardContent className="flex items-center justify-between p-6">
        <div className="flex items-center">
          <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400 mr-4" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-100">Focus on Health Goals</h3>
            <p className="text-yellow-700 dark:text-yellow-200">Activity dropped by 20% last month</p>
          </div>
        </div>
        <Button variant="secondary" className="bg-yellow-500 dark:text-yellow-100 hover:bg-yellow-400" asChild>
          <Link href='/onboarding'>
          Take Action
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

