"use client";
import { useState } from "react";
import { SharePanel, type ShareMember } from "@projectx/ui";

const MENSEN = [
  { id: "b", name: "Bram Taelman", email: "bram@dafke.be" },
  { id: "d", name: "Dries Peeters", email: "dries@dafke.be" },
  { id: "e", name: "Elise Vermeulen", email: "elise@dafke.be" },
  { id: "l", name: "Lotte Claes", email: "lotte@dafke.be" },
];

export default function Demo() {
  const [leden, setLeden] = useState<ShareMember[]>([
    { ...MENSEN[0], role: "write" },
    { ...MENSEN[1], role: "read" },
  ]);
  const [link, setLink] = useState("read");
  return (
    <div style={{ width: 420, padding: 16, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)" }}>
      <SharePanel
        members={leden}
        onMembersChange={setLeden}
        people={MENSEN}
        link="https://ui.dafkedd.be/delen/k3x9"
        linkRole={link}
        onLinkRoleChange={setLink}
      />
    </div>
  );
}
