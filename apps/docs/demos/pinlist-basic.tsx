"use client";
import { Avatar, PinList } from "@projectx/ui";

const GESPREKKEN = [
  { id: "maya", naam: "Maya Chen", tijd: "9:42" },
  { id: "noah", naam: "Noah Reed", tijd: "9:15" },
  { id: "lina", naam: "Lina Peeters", tijd: "gisteren" },
  { id: "finn", naam: "Finn De Smet", tijd: "ma" },
];

export default function Demo() {
  return (
    <PinList
      items={GESPREKKEN.map((g) => ({ id: g.id, title: g.naam, leading: <Avatar name={g.naam} size={24} />, meta: g.tijd }))}
    />
  );
}
