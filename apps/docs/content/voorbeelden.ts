/** Volledige voorbeeldschermen, opgebouwd uit bestaande componenten. */
export interface Voorbeeld {
  key: string;
  /** Vertaalsleutel onder "examples". */
  id: "agents" | "studio";
  /** Gebruikte componenten (slugs), voor de links onder het voorbeeld. */
  components: string[];
}

export const VOORBEELDEN: Voorbeeld[] = [
  {
    key: "voorbeeld-agents",
    id: "agents",
    components: ["sidebar", "app-shell", "segmented", "card", "badge", "progress", "avatar", "button"],
  },
  {
    key: "voorbeeld-studio",
    id: "studio",
    components: ["activity-rings", "stat", "chart", "avatar", "badge", "button", "card"],
  },
];
