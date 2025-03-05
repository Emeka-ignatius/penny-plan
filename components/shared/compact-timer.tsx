"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function CompactTimeComponent() {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <Card className="bg-slate-900/50 border-primary/50 backdrop-blur-sm overflow-hidden w-48 h-20">
      <CardContent className="p-2 flex flex-col items-center justify-center h-full">
        <div className="text-[8px] text-primary-900 mb-1 font-mono">TIME TO STAY FINANCIAL CAUTIOUS</div>
        <div className="text-sm font-mono text-primary">{formatTime(currentTime)}</div>
        <div className="text-xs text-primary">{formatDate(currentTime)}</div>
      </CardContent>
    </Card>
  );
}