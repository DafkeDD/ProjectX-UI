"use client";
import { ReactionPicker } from "@projectx/ui";

export default function Demo() {
  return (
    <ReactionPicker counts={{ "🎉": 8, "❤️": 3 }} defaultValue={["🎉"]}>
      Het nieuwe ontwerp staat live
    </ReactionPicker>
  );
}
