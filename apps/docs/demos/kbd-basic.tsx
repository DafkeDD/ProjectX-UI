"use client";
import { Kbd } from "@projectx/ui";

export default function Demo() {
  return (
    <>
      <Kbd keys={["mod", "K"]} />
      <Kbd keys={["mod", "shift", "P"]} />
      <Kbd>Esc</Kbd>
    </>
  );
}
