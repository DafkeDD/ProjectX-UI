import * as React from "react";
import { clsx } from "clsx";

import "./textarea.css";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={clsx("cui-textarea", className)} {...props} />;
}

export { Textarea };
