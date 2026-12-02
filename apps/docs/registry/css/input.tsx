import * as React from "react";
import { clsx } from "clsx";

import "./input.css";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={clsx("cui-input", className)} {...props} />;
}

export { Input };
