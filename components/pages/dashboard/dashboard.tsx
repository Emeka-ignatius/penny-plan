import { cn } from "@/lib/utils"

interface DashboardShellProps extends React.HTMLAttributes<HTMLDivElement> {}

export function DashboardShell({
  children,
  className,
  ...props
}: DashboardShellProps) {
  return (
    <div className={cn("max-w-6xl py-6 mx-auto w-full justify-start   px-0 md:px-6 grid items-start gap-8", className)} {...props}>
      {children}
    </div>
  )
}

