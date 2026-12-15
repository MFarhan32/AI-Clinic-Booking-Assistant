import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "bg-[#0d766d] text-white hover:bg-teal-800",
        outline:
          "border border-[#c6dcda] bg-white text-teal-950 hover:bg-teal-50",
        gold: "bg-[#ffbc38] text-teal-950 hover:bg-amber-300",
        ghost: "text-teal-800 hover:bg-teal-50",
      },
      size: {
        default: "min-h-11",
        sm: "min-h-9 px-3 py-2 text-xs rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  asChild,
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
