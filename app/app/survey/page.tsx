import type { Metadata } from "next";
import { MemberSurvey } from "./_components/member-survey";

export const metadata: Metadata = { title: "Help shape PennyPlan", robots: { index: false } };

export default function SurveyPage() {
  // The founder's WhatsApp number is set per deployment; with none set, the "chat with the founder" card is simply not shown.
  return <MemberSurvey founderNumber={process.env.NEXT_PUBLIC_FOUNDER_WHATSAPP} />;
}
