/** Volledige voorbeeldschermen, opgebouwd uit bestaande componenten. */
export interface Voorbeeld {
  key: string;
  /** Vertaalsleutel onder "examples". */
  id: "agents" | "studio" | "knoppen" | "reizen";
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
  {
    key: "voorbeeld-knoppen",
    id: "knoppen",
    components: ["copy-pill", "hold-to-delete", "slide-to-confirm", "voice-note", "volume-control", "share-bloom", "live-search", "cart-stepper", "theme-switch"],
  },
  {
    key: "voorbeeld-reizen",
    id: "reizen",
    components: ["dot-map", "date-price-strip", "sidebar", "app-shell", "segmented", "tabs", "chip", "slider", "chart", "theme"],
  },
];
