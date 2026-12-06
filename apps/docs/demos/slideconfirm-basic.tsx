"use client";
import { SlideToConfirm } from "@projectx/ui";

export default function Demo() {
  return (
    <SlideToConfirm
      label="Schuif om te betalen · €48"
      doneLabel="Betaald · €48"
      handleLabel="Schuif om €48 te betalen"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 900))}
      resetAfter={2500}
    />
  );
}
