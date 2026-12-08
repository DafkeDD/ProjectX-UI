"use client";
import { PatternLock } from "@projectx/ui";

const JUIST = [0, 3, 6, 7, 8];

export default function Demo() {
  return <PatternLock onComplete={(p) => p.join() === JUIST.join()} />;
}
