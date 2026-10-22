'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InstallPrompt(){
    const [isIOS, setIsIOS] = useState(false);  
    const [isStandalone, setIsStandalone] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

    useEffect(() => {
        setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream);
        setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);
    
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    } , []);

    if(isStandalone) {
        return null;
    }

    const handleInstall = () => {
        if(deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult: {outcome: string}) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                } else {
                    console.log('User dismissed the install prompt');
                }
                setDeferredPrompt(null)
            });
        }
    };

    return (
        <div className={cn ("fixed bottom-4 right-4 z-50", isIOS ? "block" : "block")}>
            {isIOS ? (
                <div className="bg-muted/90 backdrop-blur-sm p-4 rounded-lg shadow-md max-w-sm">
                    <h3 className="text-sm font-medium mb-2 text-foreground"> Install PennyPlan</h3>
                    <p className="text-xs text-muted-foreground mb-2">
                    To install this app on your iOS device, tap the share button{" "}
             <span role="img" aria-label="share icon">
               ⧉
             </span>{" "}
             and select "Add to Home Screen"{" "}
             <span role="img" aria-label="plus icon">
               ➕
             </span>
             .
                    </p>
                </div>
            ) : (
                <Button onClick={handleInstall} className="bg-[#C2410C] text-white rounded-lg">
                    Install PennyPlan
                </Button>
            )}
        </div>
    )

}