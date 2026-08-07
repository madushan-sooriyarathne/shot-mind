import type * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";

export const buttonVariants = tv({
  base: "font-medium rounded-2xl transition-all focus:outline-none focus:ring-2 focus:ring-voltage-magenta disabled:opacity-50 disabled:pointer-events-none inline-flex items-center justify-center cursor-pointer",
  variants: {
    color: {
      primary: "bg-voltage-magenta text-pure-white hover:opacity-90 active:scale-[0.98]",
      secondary:
        "bg-pure-white text-ink-black border border-ink-black hover:bg-porcelain active:scale-[0.98]",
      dark: "bg-ink-black text-pure-white hover:bg-graphite active:scale-[0.98]",
      danger: "bg-signal-red text-pure-white hover:opacity-90 active:scale-[0.98]",
    },
    size: {
      sm: "text-xs px-3 py-1.5",
      md: "text-sm px-4 py-2.5",
      lg: "text-base px-5 py-3",
    },
  },
  defaultVariants: {
    color: "primary",
    size: "md",
  },
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    ButtonVariants {}

export function Button({ className, color, size, ...props }: ButtonProps) {
  return <button className={buttonVariants({ color, size, className })} {...props} />;
}
