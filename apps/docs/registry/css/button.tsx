import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { clsx } from "clsx";

import "./button.css";

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  /** Render het kind-element (bv. een next/link `<Link>`) in plaats van een `<button>`. */
  asChild?: boolean;
};

function buttonClassName({
  variant = "default",
  size = "default",
  className,
}: Pick<ButtonProps, "variant" | "size" | "className"> = {}) {
  return clsx(
    "cui-button",
    variant !== "default" && `cui-button--${variant}`,
    size !== "default" && `cui-button--${size}`,
    className,
  );
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={buttonClassName({ variant, size, className })} {...props} />;
}

export { Button, buttonClassName, type ButtonProps };
