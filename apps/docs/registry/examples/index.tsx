import type { ComponentType } from "react";

import BadgeDemo from "./badge-demo";
import ButtonDemo from "./button-demo";
import CardDemo from "./card-demo";
import CheckboxDemo from "./checkbox-demo";
import DialogDemo from "./dialog-demo";
import DropdownMenuDemo from "./dropdown-menu-demo";
import InputDemo from "./input-demo";
import LabelDemo from "./label-demo";
import SeparatorDemo from "./separator-demo";
import SwitchDemo from "./switch-demo";
import TextareaDemo from "./textarea-demo";
import TooltipDemo from "./tooltip-demo";

/** Demo per component, getoond op de docs-pagina. Key = registry-naam. */
export const examples: Record<string, ComponentType> = {
  badge: BadgeDemo,
  button: ButtonDemo,
  card: CardDemo,
  checkbox: CheckboxDemo,
  dialog: DialogDemo,
  "dropdown-menu": DropdownMenuDemo,
  input: InputDemo,
  label: LabelDemo,
  separator: SeparatorDemo,
  switch: SwitchDemo,
  textarea: TextareaDemo,
  tooltip: TooltipDemo,
};
