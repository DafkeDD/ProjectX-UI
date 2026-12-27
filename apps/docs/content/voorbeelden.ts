/** Volledige voorbeeldschermen, opgebouwd uit bestaande componenten. */
export interface Voorbeeld {
  key: string;
  /** Vertaalsleutel onder "examples". */
  id: "agents" | "studio" | "knoppen" | "reizen" | "micro" | "team" | "assistent" | "taakbord" | "inbox" | "beweging" | "verlof" | "afrekenen" | "deals" | "projecten" | "bezorging";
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
  {
    key: "voorbeeld-micro",
    id: "micro",
    components: [
      "accordion", "notification-bell", "liquid-tabs", "dynamic-island", "velocity-slider", "voice-note", "reaction-picker", "toast",
      "pull-to-refresh", "sortable-list", "pattern-lock", "undo-countdown", "slide-to-confirm", "typing-bubble", "tilt-card",
      "long-press-menu", "battery-charge", "streak-counter", "command", "swipe-to-delete",
    ],
  },
  {
    key: "voorbeeld-team",
    id: "team",
    components: ["icon-rail", "sidebar", "search-field", "segmented", "chip", "skeleton", "data-table", "card", "avatar", "badge"],
  },
  {
    key: "voorbeeld-assistent",
    id: "assistent",
    components: ["prompt-input", "streaming-text", "tool-call", "avatar", "badge", "button"],
  },
  {
    key: "voorbeeld-taakbord",
    id: "taakbord",
    components: ["kanban", "progress", "avatar", "badge", "input"],
  },
  {
    key: "voorbeeld-inbox",
    id: "inbox",
    components: ["send-button", "swipe-actions", "star-button", "pin-list", "switch", "segmented", "time-field", "download-button", "avatar-stack", "hold-to-delete"],
  },
  {
    key: "voorbeeld-beweging",
    id: "beweging",
    components: ["equalizer", "card-flip", "float-field", "play-pause", "view-toggle", "tiny-loader", "switch", "star-button", "progress", "download-button", "send-button", "menu-toggle", "slide-to-confirm", "theme-switch"],
  },
  {
    key: "voorbeeld-verlof",
    id: "verlof",
    components: ["leave-planner", "confetti", "avatar", "badge"],
  },
  {
    key: "voorbeeld-afrekenen",
    id: "afrekenen",
    components: ["pay-card", "field", "input", "button"],
  },
  {
    key: "voorbeeld-deals",
    id: "deals",
    components: ["funnel-chart", "gauge", "kanban", "badge", "avatar"],
  },
  {
    key: "voorbeeld-projecten",
    id: "projecten",
    components: ["gantt-chart", "workload-grid", "segmented", "checkbox", "badge"],
  },
  {
    key: "voorbeeld-bezorging",
    id: "bezorging",
    components: ["float-field", "password-gate", "segmented", "checkbox", "radio-group", "step-tracker", "tiny-loader", "badge"],
  },
];
