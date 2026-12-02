"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { clsx } from "clsx";

import "./switch.css";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={clsx("cui-switch", className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="cui-switch__thumb" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
