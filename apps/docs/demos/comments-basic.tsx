"use client";
import { useState } from "react";
import { CommentThread, type CommentItem } from "@projectx/ui";

const BEGIN: CommentItem[] = [
  { id: "1", author: "Tara Teugels", time: "5 dagen geleden", text: "Ik zoek het uit en laat het je tegen het einde van de week weten 😎" },
  { id: "2", author: "Anna Smet", time: "5 dagen geleden", text: "Ik werk de Instagram-planning uit, Tara neemt Facebook voor haar rekening." },
  { id: "3", author: "Daan Peeters", time: "6 dagen geleden", text: "Ik doe graag mee aan die marketingcampagne 🙂 Wat zijn de volgende stappen?" },
];

export default function Demo() {
  const [lijst, setLijst] = useState(BEGIN);
  return (
    <CommentThread
      user={{ name: "Sam Wouters" }}
      comments={lijst}
      onSubmit={(tekst) => setLijst((l) => [{ id: String(Date.now()), author: "Sam Wouters", time: "zonet", text: tekst }, ...l])}
    />
  );
}
