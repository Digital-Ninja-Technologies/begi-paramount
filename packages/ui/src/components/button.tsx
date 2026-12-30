import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@begi-paramount/ui/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding font-heading text-sm font-bold whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/70 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-brand-blue text-white hover:bg-brand-blue-deep",
        "brand-green":
          "bg-brand-green-text text-white hover:bg-[#1c5a19]",
        outline:
          "border-brand-blue bg-white text-brand-blue hover:bg-brand-tint hover:text-brand-blue-deep",
        navy: "bg-brand-navy text-white hover:bg-[#1d3163]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[#dfe9f9]",
        ghost:
          "hover:bg-brand-tint hover:text-brand-navy",
        destructive:
          "bg-destructive text-white hover:bg-[#6f1b11]",
        link: "text-brand-blue underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4",
        sm: "h-8 gap-1.5 px-3 text-xs",
        lg: "h-11 gap-2 rounded-b-[12px] rounded-t-none px-5 text-[15px]",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
