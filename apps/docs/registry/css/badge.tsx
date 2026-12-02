import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { clsx } from "clsx";

import "./badge.css";

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: "default" | "secondary" | "destructive" | "success" | "outline";
  asChild?: boolean;
};

function Badge({ className, variant = "default", asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      data-slot="badge"
      className={clsx("cui-badge", variant !== "default" && `cui-badge--${variant}`, className)}
      {...props}
    />
  );
}

export { Badge, type BadgeProps };
