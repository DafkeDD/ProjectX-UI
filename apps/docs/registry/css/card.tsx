import * as React from "react";
import { clsx } from "clsx";

import "./card.css";

function part(name: string, slot: string) {
  function Part({ className, ...props }: React.ComponentProps<"div">) {
    return <div data-slot={slot} className={clsx(name, className)} {...props} />;
  }
  return Part;
}

const Card = part("cui-card", "card");
const CardHeader = part("cui-card__header", "card-header");
const CardTitle = part("cui-card__title", "card-title");
const CardDescription = part("cui-card__description", "card-description");
const CardContent = part("cui-card__content", "card-content");
const CardFooter = part("cui-card__footer", "card-footer");

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
