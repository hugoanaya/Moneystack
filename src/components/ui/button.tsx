import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "min-h-11 max-w-full cursor-pointer rounded-full px-4 py-2 text-[15px] font-medium wrap-anywhere disabled:cursor-default disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "min-h-12 bg-primary px-7 text-base font-semibold text-primary-foreground",
        outline:
          "border border-input bg-background aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
        destructive: "min-h-12 bg-destructive px-7 text-base font-semibold text-primary-foreground",
        dashed: "border border-dashed border-muted-foreground font-semibold text-primary",
        link: "px-3 font-semibold text-primary",
        ghost: "px-1 font-normal text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Button({
  className,
  variant,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}
