import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@begi-paramount/ui/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

const badgeVariants = cva(
  "group/badge inline-flex shrink-0 items-center justify-center gap-1.5 rounded-b-[7px] rounded-t-none border border-transparent px-2 py-0.5 text-sm font-semibold whitespace-nowrap transition-all [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        neutral: "bg-[#eceff5] text-[#3f4860]",
        info: "bg-[#dfe9f9] text-brand-blue-deep",
        good: "bg-[#e4f5e3] text-[#1c5a19]",
        warn: "bg-[#fff1b8] text-[#5f4800]",
        bad: "bg-[#fde8e6] text-[#8a2216]",
        outline: "border-border text-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

function Badge({
  className,
  variant = "neutral",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
