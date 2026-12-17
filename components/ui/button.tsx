import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-medium text-white hover:bg-teal-900 focus-visible:ring-2 disabled:opacity-50",
);

function Button({
  asChild = false,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Component = asChild ? Slot.Root : "button";
  return <Component data-slot="button" className={cn(buttonVariants(), className)} {...props} />;
}

export { Button, buttonVariants };
