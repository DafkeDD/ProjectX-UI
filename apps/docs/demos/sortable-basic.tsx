"use client";
import { SortableList } from "@projectx/ui";

export default function Demo() {
  return (
    <SortableList
      aria-label="Taken"
      style={{ width: 320 }}
      defaultItems={[
        { id: "a", label: "Ontwerp nakijken", meta: "ma" },
        { id: "b", label: "Teksten vertalen", meta: "di" },
        { id: "c", label: "Release voorbereiden", meta: "wo" },
        { id: "d", label: "Klant terugbellen", meta: "do" },
        { id: "e", label: "Facturen versturen", meta: "vr" },
      ]}
    />
  );
}
