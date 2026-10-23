import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // PennyPlan: soft orange for helpful extras (DESIGN.md button-tonal)
        tonal: "bg-pp-brand-container text-pp-on-brand-container hover:opacity-90",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
        // PennyPlan app: height follows the variant (DESIGN.md): primary/secondary/destructive 52, tonal 48, ghost 44
        app: "h-[52px] rounded-lg px-5 text-base font-semibold active:scale-[0.98]",
      },
      block: { true: "w-full", false: "" },
    },
    compoundVariants: [
      { variant: "tonal", size: "app", className: "h-12 px-4" },
      { variant: "ghost", size: "app", className: "h-11 px-3 text-sm" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      block: false,
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  /** keeps the label and shows a spinner on top, so the button never changes width */
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, block, className }), loading && "relative")
    if (asChild) {
      return (
        <Slot className={classes} ref={ref} {...props}>
          {children}
        </Slot>
      )
    }
    return (
      <button className={classes} ref={ref} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
        <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>{children}</span>
        {loading && <Loader2 aria-hidden className="absolute !size-5 animate-spin" />}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
