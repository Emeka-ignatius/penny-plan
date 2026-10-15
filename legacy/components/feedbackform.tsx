"use client";

import { submitFeedback } from "@/actions/feedback-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import MaxWidthWrapper from "./shared/max-widthwrapper";

export function FeedbackForm({ userId }: { userId: string }) {
  const [feedback, setFeedback] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (formData: FormData) => {
    const feedback = formData.get("feedback") as string;
    const category = formData.get("category") as string | undefined;
    const rating = formData.get("rating") ? parseInt(formData.get("rating") as string) : undefined;

    if (!feedback.trim()) {
      toast.error("Please enter your feedback.");
      return;
    }

    startTransition(async () => {
        try {
            const result = await submitFeedback({ userId, feedback, category, rating });
            if(result.success) {
                toast.success("Thank you for your feedback!");
                if (result.warning) {
                    toast.warning(result.warning);
                  }
                setFeedback("");
                setCategory(undefined);
                setRating(undefined);

            }
        } catch (error) {
          toast.error("Failed to submit feedback. Please try again.");
        }
      });
  };

  return (
    <MaxWidthWrapper className="py-10">
    <form action={handleSubmit} className="space-y-4 max-w-2xl mx-auto items-center justify-center">
        <h2 className="text-xl font-bold">Share Your Feedback</h2>
        <Textarea
          name="feedback"
          placeholder="Tell us about your experience with the new features..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={5}
        />
        <div>
          <label className="block text-sm font-medium mb-1">Category (optional)</label>
          <Select onValueChange={setCategory} value={category}>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Bug">Bug</SelectItem>
              <SelectItem value="Feature Request">Feature Request</SelectItem>
              <SelectItem value="UI/UX">UI/UX</SelectItem>
              <SelectItem value="Performance">Performance</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          {/* Hidden input to include category in form data */}
          <input type="hidden" name="category" value={category || ""} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Rating (optional, 1-5)</label>
          <Select onValueChange={(value) => setRating(parseInt(value))} value={rating?.toString()}>
            <SelectTrigger>
              <SelectValue placeholder="Select a rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
              <SelectItem value="4">4</SelectItem>
              <SelectItem value="5">5</SelectItem>
            </SelectContent>
          </Select>
          {/* Hidden input to include rating in form data */}
          <input type="hidden" name="rating" value={rating || ""} />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Submitting..." : "Submit Feedback"}
        </Button>
      </form>
    </MaxWidthWrapper>
  );
}