"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { PreferencesSetup } from "../pages/dashboard/preferences-setup"
import {  SignIn } from "./sign-in-form"

const steps = ["Welcome", "Signup", "Preferences"]

export function OnboardingFlow() {
  const [currentStep, setCurrentStep] = useState(0)

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0))

  return (
    <Card className="">
      <CardHeader>
        <CardTitle className="text-center mx-auto">
          {steps[currentStep]}
        </CardTitle>
        <CardDescription className="text-center mx-auto">
          {currentStep === 0 &&
            "Track your expenses effortlessly with Penny Plan"}
          {currentStep === 1 && "Create your account to get started"}
          {currentStep === 2 && "Set your preferences"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {currentStep === 0 && (
          <div className="text-start">
            <p className="mb-4">
              Welcome to PennyPlan, your personal expense tracking assistant.
            </p>
            <p>With Penny Plan, you can:</p>
            <ul className="list-disc list-inside text-left mt-2">
              <li>Easily log your daily expenses</li>
              <li>Set and track financial goals</li>
              <li>Visualize your spending habits</li>
              <li>Get insights to improve your financial health</li>
            </ul>
          </div>
        )}
        {currentStep === 1 && <SignIn />}
        {currentStep === 2 && <PreferencesSetup />}
      </CardContent>
      <CardFooter className="flex justify-between">
        {currentStep > 0 && (
          <Button onClick={prevStep} variant="outline">
            Back
          </Button>
        )}
        {currentStep < steps.length - 1 && (
          <Button onClick={nextStep} className="ml-auto">
            Next
          </Button>
        )}
        {currentStep === steps.length - 1 && (
          <Button
            onClick={() => console.log("Finish onboarding")}
            className="ml-auto"
          >
            Finish
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

