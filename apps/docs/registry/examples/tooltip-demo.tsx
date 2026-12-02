import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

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
