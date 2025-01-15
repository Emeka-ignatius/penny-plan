import { cn } from "@/lib/utils"

interface DashboardShellProps extends React.HTMLAttributes<HTMLDivElement> {}

export function DashboardShell({
  children,
  className,
  ...props
}: DashboardShellProps) {
  return (
    <div className={cn("max-w-7xl py-6 mx-auto px-5 md:px-0 grid items-start gap-8", className)} {...props}>
      {children}
    </div>
  )
}

