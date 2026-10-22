import Image from "next/image";

/** The app's own Home screen inside a Mac-style window, shown from tablet width up. It rises out of the dark hero onto the light page below. */
export function AppPreview() {
  return (
    <div className="relative z-10 -mt-44 hidden px-[clamp(1rem,5vw,5rem)] md:block">
      <div className="mx-auto max-w-[1040px] overflow-hidden rounded-[20px] border border-slate-700/70 bg-[#0B1220] shadow-[0_40px_100px_rgba(15,23,42,0.45)]">
        <div className="relative flex items-center border-b border-slate-800 px-4 py-3">
          <div className="flex gap-2" aria-hidden>
            <span className="size-3 rounded-full bg-[#FF5F57]" />
            <span className="size-3 rounded-full bg-[#FEBC2E]" />
            <span className="size-3 rounded-full bg-[#28C840]" />
          </div>
          <span className="absolute inset-x-0 text-center font-mono text-xs text-slate-400">pennyplan.com.ng/app</span>
        </div>

        {/* Only the top of the screen is shown, fading into the window so it reads as "there is more inside". */}
        <div className="relative max-h-[520px] overflow-hidden lg:max-h-[620px]">
          <Image src="/assets/mac-screen-inspo.png" alt="PennyPlan Home: today's safe-to-spend, quick logging and recent entries" width={1142} height={942} sizes="(min-width: 1040px) 1040px, 100vw" priority className="h-auto w-full" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0B1220] to-transparent" />
        </div>
      </div>
    </div>
  );
}
