"use client";

import { testCronJob } from "@/actions/test-cron";
import { Button } from "./ui/button";

export default function TestButton() {
    async function handleClick() {
        const result = await testCronJob();
        alert(result);
    }

    return <Button onClick={handleClick}>Run Cron Test</Button>;
}
