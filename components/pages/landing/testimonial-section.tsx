"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from "next/image"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Small Business Owner",
    content: "Penny Plan has transformed how I manage my business finances. The insights it provides are invaluable!",
    // avatar: "/avatars/sarah-johnson.jpg",
  },
  {
    name: "Michael Chen",
    role: "Freelance Designer",
    content: "As a freelancer, Penny Plan has made expense tracking a breeze. I couldn't imagine working without it now.",
    // avatar: "/avatars/michael-chen.jpg",
  },
  {
    name: "Emily Rodriguez",
    role: "Recent Graduate",
    content: "Penny Plan helped me tackle my student loans and build a solid financial foundation. It's user-friendly and incredibly helpful!",
    // avatar: "/avatars/emily-rodriguez.jpg",
  },
]

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length)
  }

  return (
    <section className="py-20 bg-muted/30">
      <MaxWidthWrapper>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12 text-primary">Hear from Our Happy Users</h2>
        <div className="relative">
          <Card className="max-w-2xl mx-auto bg-card">
            <CardContent className="pt-6">
              <div className="flex items-center mb-6">
                {/* <Image
                  src={testimonials[currentIndex].avatar}
                  alt={testimonials[currentIndex].name}
                  width={80}
                  height={80}
                  className="rounded-full mr-4 border-4 border-primary"
                /> */}
                <div>
                  <h3 className="font-semibold text-lg text-primary">{testimonials[currentIndex].name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonials[currentIndex].role}</p>
                </div>
              </div>
              <p className="text-lg italic text-card-foreground">"{testimonials[currentIndex].content}"</p>
            </CardContent>
          </Card>
          <div className="flex justify-center mt-6 space-x-4">
            <Button variant="outline" size="icon" onClick={prevTestimonial} className="bg-card hover:bg-card/90">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextTestimonial} className="bg-card hover:bg-card/90">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      </MaxWidthWrapper>
    </section>
  )
}

