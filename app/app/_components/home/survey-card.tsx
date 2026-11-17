"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { surveyCopy } from "@/lib/messages/survey-copy";
import { useSurvey } from "@/lib/queries/survey";
import { cn } from "@/lib/utils";
import { PennyFace } from "@/components/survey/survey-art";
import { founderLink, showSurveyCard, snoozeSurveyCard, surveyCardHidden } from "@/components/survey/flow";
import { useApp } from "../app-provider";

/**
 * "Help shape PennyPlan": a short survey, offered once someone has used the app a little and never again after they answer.
 * "Not now" hides it for a week. The founder's WhatsApp link is only a link: the person starts that chat if they want to.
 */
export function SurveyCard() {
  const { diary } = useApp();
  const survey = useSurvey();
  const [hidden, setHidden] = useState(false);
  const show = !hidden && showSurveyCard({ status: survey.data?.status, entries: diary.entries.length, hidden: surveyCardHidden(localStorage) });
  if (!show) return null;
  const chat = founderLink(process.env.NEXT_PUBLIC_FOUNDER_WHATSAPP);

  return (
    <section aria-labelledby="survey-card-title" className="space-y-3 rounded-pp-lg bg-pp-brand-container p-4 text-pp-on-brand-container">
      <div className="flex items-start gap-3">
        <PennyFace face="smile" className="size-12 shrink-0" />
        <div className="space-y-1">
          <h2 id="survey-card-title" className="text-title-md">
            {surveyCopy.cardTitle}
          </h2>
          <p className="text-body-md">{surveyCopy.cardBody}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/app/survey" className={cn(buttonVariants({ size: "app" }))}>
          {survey.data?.status === "started" ? surveyCopy.cardContinue : surveyCopy.cardStart}
        </Link>
        <Button
          size="app"
          variant="ghost"
          onClick={() => {
            snoozeSurveyCard(localStorage);
            setHidden(true);
          }}
        >
          {surveyCopy.cardLater}
        </Button>
      </div>
      {chat && (
        <a href={chat} target="_blank" rel="noopener noreferrer" className="flex min-h-touch items-center gap-2 text-label-md underline-offset-2 hover:underline">
          <MessageCircle aria-hidden size={18} />
          {surveyCopy.cardFounder}
        </a>
      )}
    </section>
  );
}
