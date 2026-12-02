// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Button } from "@/registry/css/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/css/tooltip";

export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Hover mij</Button>
      </TooltipTrigger>
      <TooltipContent>Toegevoegd aan de bibliotheek</TooltipContent>
    </Tooltip>
  );
}
