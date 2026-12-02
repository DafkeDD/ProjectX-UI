"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_BUBBLE: Record<string, string> = {
  "them": "self-start bg-[color:var(--lui-chat-them)] text-[color:var(--lui-chat-them-text)] [&.ui-bubble-tail]:[border-bottom-left-radius:4px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-top-left-radius:0] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-bottom-left-radius:var(--r-sm)] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:left-[-7px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:[clip-path:polygon(0_0,_100%_0,_100%_100%)] [.ui-chat-workspace_&]:ml-[46px]",
  "me": "ui-bubble-me self-end bg-[color:var(--lui-chat-me)] text-[color:var(--lui-chat-me-text)] [&.ui-bubble-tail]:[border-bottom-right-radius:4px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-top-right-radius:0] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-bottom-right-radius:var(--r-sm)] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:right-[-7px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:[clip-path:polygon(0_0,_100%_0,_0_100%)]",
  "tail": "ui-bubble-tail mt-[6px] [.ui-chat-messenger_&]:before:content-[''] [.ui-chat-messenger_&]:before:absolute [.ui-chat-messenger_&]:before:top-0 [.ui-chat-messenger_&]:before:w-[8px] [.ui-chat-messenger_&]:before:h-[12px] [.ui-chat-messenger_&]:before:bg-[color:inherit] [.ui-chat-workspace_&]:mt-[12px] [.ui-chat-community_&]:mt-[14px] [.ui-chat-community_&]:pt-[4px]",
  "author": "text-sm font-[650] text-blue [.ui-bubble-head_&]:text-sm [.ui-bubble-head_&]:text-text [.ui-chat-community_.ui-bubble-head_&]:text-base [.ui-chat-community_.ui-bubble-head_&]:font-[650]",
  "media": "m-[-3px_-6px_2px] rounded-sm overflow-hidden [&>img]:block [&>img]:w-full",
  "meta": "ui-bubble-meta [float:right] inline-flex items-center gap-[3px] m-[6px_-2px_-3px_12px] leading-[1] text-[11px] opacity-[.72] whitespace-nowrap",
  "time": "tabular-nums [.ui-bubble-head_&]:text-xs [.ui-bubble-head_&]:text-text-3",
  "avatar": "absolute left-[-46px] top-[2px] inline-flex [.ui-chat-community_&]:left-[16px] [.ui-chat-community_&]:top-[6px]",
  "head": "ui-bubble-head flex items-baseline gap-[8px] min-w-0 [.ui-chat-workspace_.ui-bubble-me_&]:justify-end",
};

/* ------------------------------------------------------------------ */
/* Chat — de omhulling                                                 */
/* ------------------------------------------------------------------ */

export type ChatLook = "default" | "messenger" | "workspace" | "community";

/* De look bepaalt ook de opbouw van een bericht (tijd in de bel of in een kop erboven). */
const ChatLookContext = React.createContext<ChatLook>("default");

/** Looks waarin een bericht een kop heeft met naam en tijd, en een avatar ernaast. */
const MET_KOP: ChatLook[] = ["workspace", "community"];

export interface ChatProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Uitzicht.
   * - "default" volgt het thema (accentkleur voor eigen berichten).
   * - "messenger": groene bellen met staartje en een patroon achter het gesprek.
   * - "workspace": zakelijk teamgesprek; avatar, naam en tijd boven elke bel, paarse accenten.
   * - "community": community-server; geen bellen, alles links met avatar en gekleurde naam.
   */
  look?: ChatLook;
  /**
   * Wat een smalle Chat (onder 560px breed) toont: de lijst of het gesprek.
   * Breder staan ze altijd naast elkaar.
   */
  view?: "list" | "conversation";
}

/** Chat — omhulling met de lijst gesprekken links en het gesprek rechts. */
export const Chat = React.forwardRef<HTMLDivElement, ChatProps>(function Chat(
  { look = "default", view = "list", className, ...rest },
  ref
) {
  return (
    <ChatLookContext.Provider value={look}>
      <div
        ref={ref}
        data-look={look}
        data-view={view}
        className={cn(
          "ui-chat [--lui-chat-me:var(--accent)] [--lui-chat-me-text:var(--accent-fg)] [--lui-chat-them:var(--surface)] [--lui-chat-them-text:var(--text)] [--lui-chat-read:currentColor] [--lui-chat-send:var(--accent)] [--lui-chat-wall:var(--surface-2)] [container-type:inline-size] flex items-stretch min-h-[420px] min-w-0 border border-solid border-border rounded-xl bg-surface text-text overflow-hidden",
          look === "messenger" && "ui-chat-messenger [--lui-chat-me:color-mix(in_srgb,_var(--green)_24%,_var(--surface))] [--lui-chat-me-text:var(--text)] [--lui-chat-them:var(--surface)] [--lui-chat-read:var(--blue)] [--lui-chat-send:var(--green)] [--lui-chat-wall:color-mix(in_srgb,_var(--amber)_9%,_var(--surface-2))]",
          look === "workspace" && "ui-chat-workspace [--lui-chat-me:color-mix(in_srgb,_var(--violet)_13%,_var(--surface))] [--lui-chat-me-text:var(--text)] [--lui-chat-them:var(--surface)] [--lui-chat-read:var(--violet)] [--lui-chat-send:var(--violet)] [--lui-chat-wall:var(--surface-2)] rounded-md",
          look === "community" && "ui-chat-community [--lui-chat-me:transparent] [--lui-chat-me-text:var(--text)] [--lui-chat-them:transparent] [--lui-chat-them-text:var(--text)] [--lui-chat-send:color-mix(in_srgb,_var(--violet)_60%,_var(--blue))] [--lui-chat-wall:var(--surface)] bg-surface-2 rounded-md",
          className
        )}
        {...rest}
      />
    </ChatLookContext.Provider>
  );
});

/** ChatAside — derde kolom, bijvoorbeeld de leden; verdwijnt als de Chat smaller is dan 700px. */
export const ChatAside = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(function ChatAside(
  { className, ...rest },
  ref
) {
  return <aside ref={ref} className={cn("[flex:0_0_200px] min-w-0 overflow-y-auto py-[14px] px-[12px] border-l border-solid border-l-border [@container(max-width:_700px)]:[.ui-chat_&]:hidden [.ui-chat-community_&]:border-l-0 [.ui-chat-community_&]:bg-surface-2", className)} {...rest} />;
});

/** ChatPane — de rechterkolom: ChatHeader, ChatMessages en ChatInput onder elkaar. */
export const ChatPane = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(function ChatPane(
  { className, ...rest },
  ref
) {
  return <section ref={ref} className={cn("[@container(max-width:_560px)]:[.ui-chat[data-view='list']_&]:hidden flex-1 flex flex-col min-w-0 min-h-0 [.ui-chat-community_&]:bg-[color:var(--lui-chat-wall)]", className)} {...rest} />;
});

/* ------------------------------------------------------------------ */
/* Lijst met gesprekken                                                */
/* ------------------------------------------------------------------ */

interface ConversationContextValue {
  value?: string;
  select: (value: string) => void;
  query: string;
}

const ConversationContext = React.createContext<ConversationContextValue | null>(null);

export interface ConversationListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Het geopende gesprek (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Zoekveld bovenaan; filtert op naam en voorbeeldtekst. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Tekst wanneer de zoekterm niets oplevert. */
  emptyMessage?: React.ReactNode;
  /** Kop boven de lijst, bijvoorbeeld "Chats". */
  heading?: React.ReactNode;
}

/** ConversationList — gesprekken met avatar, laatste bericht, tijd en ongelezen teller. */
export const ConversationList = React.forwardRef<HTMLDivElement, ConversationListProps>(function ConversationList(
  {
    value,
    defaultValue,
    onValueChange,
    searchable,
    searchPlaceholder = "Gesprekken zoeken…",
    emptyMessage = "Geen gesprekken gevonden.",
    heading,
    className,
    children,
    "aria-label": ariaLabel = "Gesprekken",
    ...rest
  },
  ref
) {
  const [internal, setInternal] = React.useState(defaultValue);
  const [query, setQuery] = React.useState("");
  const huidig = value ?? internal;
  const lijst = React.useRef<HTMLDivElement | null>(null);
  const [leeg, setLeeg] = React.useState(false);

  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  React.useEffect(() => {
    setLeeg((lijst.current?.querySelectorAll("[data-lui-conversation]:not([hidden])").length ?? 0) === 0);
  }, [query, children]);

  const navigeer = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const items = Array.from(lijst.current?.querySelectorAll<HTMLElement>("[data-lui-conversation]:not([hidden])") ?? []);
    if (items.length === 0) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const stap = event.key === "ArrowDown" ? 1 : -1;
    const volgende = index === -1 ? (stap === 1 ? 0 : items.length - 1) : (index + stap + items.length) % items.length;
    items[volgende].focus();
  };

  return (
    <ConversationContext.Provider value={{ value: huidig, select, query }}>
      <div ref={ref} className={cn("[@container(max-width:_560px)]:[.ui-chat_&]:[flex:1_1_auto] [@container(max-width:_560px)]:[.ui-chat_&]:max-w-[none] [@container(max-width:_560px)]:[.ui-chat_&]:border-r-0 [@container(max-width:_560px)]:[.ui-chat[data-view='conversation']_&]:hidden [flex:0_0_300px] max-w-[42%] flex flex-col gap-[8px] min-w-0 min-h-0 p-[12px] border-r border-solid border-r-border [.ui-chat-workspace_&]:bg-surface-2 [.ui-chat-community_&]:[flex-basis:210px] [.ui-chat-community_&]:border-r-0", className)} {...rest}>
        {heading && <div className="p-[4px_6px_2px] text-xl font-bold tracking-[-.01em] [.ui-chat-community_&]:text-[11px] [.ui-chat-community_&]:font-bold [.ui-chat-community_&]:tracking-[.05em] [.ui-chat-community_&]:uppercase [.ui-chat-community_&]:text-text-3">{heading}</div>}
        {searchable && (
          <label className="flex items-center gap-[8px] h-[38px] py-0 px-[12px] rounded-full bg-surface-3 text-text-3 focus-within:shadow-ring [.ui-chat-workspace_&]:rounded-xs [.ui-chat-community_&]:rounded-xs [.ui-chat-community_&]:h-[32px]">
            <Icon name="search" size={15} />
            <input
              type="search"
              className="flex-1 min-w-0 border-0 outline-none bg-transparent text-sm text-text placeholder:text-text-3"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
        <div ref={lijst} role="list" aria-label={ariaLabel} className="flex flex-col gap-[2px] overflow-y-auto min-h-0" onKeyDown={navigeer}>
          {children}
        </div>
        {leeg && <div className="py-[18px] px-[8px] text-center text-sm text-text-3">{emptyMessage}</div>}
      </div>
    </ConversationContext.Provider>
  );
});

export interface ConversationItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  name: string;
  /** Avatar-element, bijvoorbeeld <Avatar name="…" status="online" />. */
  avatar?: React.ReactNode;
  /** Laatste bericht. */
  preview?: React.ReactNode;
  time?: React.ReactNode;
  /** Aantal ongelezen berichten; 0 of leeg toont niets. */
  unread?: number;
  /** Leesstatus van je eigen laatste bericht, als vinkjes voor de voorbeeldtekst. */
  receipt?: ChatReceipt;
  /** Gedempt gesprek: de teller wordt grijs. */
  muted?: boolean;
}

export const ConversationItem = React.forwardRef<HTMLButtonElement, ConversationItemProps>(function ConversationItem(
  { value, name, avatar, preview, time, unread, receipt, muted, className, onClick, ...rest },
  ref
) {
  const context = React.useContext(ConversationContext);
  if (!context) throw new Error("<ConversationItem> moet binnen <ConversationList> staan.");
  const actief = context.value === value;
  const tekst = `${name} ${typeof preview === "string" ? preview : ""}`.toLowerCase();
  const zichtbaar = !context.query.trim() || tekst.includes(context.query.trim().toLowerCase());
  const label = unread ? `${name}, ${unread} ongelezen` : name;
  // Zonder voorbeeldtekst (bv. een kanaal) blijft alles op één regel, met de teller rechts.
  const tweeRegels = Boolean(preview || receipt);
  const teller = unread ? <span className={cn("flex-none min-w-[20px] h-[20px] py-0 px-[6px] inline-grid place-items-center rounded-full bg-[color:var(--lui-chat-send)] text-text-inv text-[11px] font-bold", muted && "bg-text-3")}>{unread}</span> : null;

  return (
    <button
      ref={ref}
      type="button"
      role="listitem"
      data-lui-conversation=""
      hidden={!zichtbaar || undefined}
      aria-current={actief || undefined}
      aria-label={label}
      data-state={actief ? "active" : undefined}
      className={cn("flex items-center gap-[12px] w-full min-w-0 p-[10px] border-0 rounded-lg bg-transparent text-[color:inherit] text-left cursor-pointer [transition:background_var(--dur)_var(--ease)] hover:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring data-[state=active]:bg-[color:color-mix(in_srgb,_var(--text)_7%,_transparent)] [.ui-chat-workspace_&]:rounded-xs [.ui-chat-workspace_&]:py-[8px] [.ui-chat-workspace_&]:px-[10px] [.ui-chat-workspace_&]:data-[state=active]:bg-surface-3 [.ui-chat-workspace_&]:data-[state=active]:shadow-[inset_3px_0_0_var(--violet)] [.ui-chat-community_&]:rounded-xs [.ui-chat-community_&]:py-[6px] [.ui-chat-community_&]:px-[8px] [.ui-chat-community_&]:gap-[8px] [.ui-chat-community_&]:data-[state=active]:bg-[color:color-mix(in_srgb,_var(--text)_10%,_transparent)] motion-reduce:[transition:none]", className)}
      onClick={(event) => {
        onClick?.(event);
        context.select(value);
      }}
      {...rest}
    >
      {avatar && <span className="flex-none inline-flex">{avatar}</span>}
      <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
        <span className="flex items-center justify-between gap-[8px] min-w-0">
          <span className="text-base font-[650] whitespace-nowrap overflow-hidden text-ellipsis">{name}</span>
          {time && <span className={cn("flex-none text-xs text-text-3", unread && !muted && "text-[color:var(--lui-chat-send)] font-[650]")}>{time}</span>}
          {!tweeRegels && teller}
        </span>
        {tweeRegels && (
          <span className="flex items-center justify-between gap-[8px] min-w-0">
            <span className="flex items-center gap-[3px] min-w-0 text-sm text-text-3 whitespace-nowrap overflow-hidden text-ellipsis">
              {receipt && <ReceiptIcon receipt={receipt} />}
              {preview}
            </span>
            {teller}
          </span>
        )}
      </span>
    </button>
  );
});

/* ------------------------------------------------------------------ */
/* Kop van het gesprek                                                 */
/* ------------------------------------------------------------------ */

export interface ChatHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  avatar?: React.ReactNode;
  name: React.ReactNode;
  /** Regel onder de naam: "online", "typt…", "Acme Corp". */
  status?: React.ReactNode;
  /** Knoppen rechts, bijvoorbeeld bellen en videobellen. */
  actions?: React.ReactNode;
  /** Toont een terugknop (handig op een smal scherm). */
  onBack?: () => void;
  backLabel?: string;
}

export const ChatHeader = React.forwardRef<HTMLElement, ChatHeaderProps>(function ChatHeader(
  { avatar, name, status, actions, onBack, backLabel = "Terug naar gesprekken", className, ...rest },
  ref
) {
  return (
    <header ref={ref} className={cn("flex items-center gap-[12px] min-w-0 py-[12px] px-[14px] border-b border-solid border-b-border [.ui-chat-community_&]:py-[10px] [.ui-chat-community_&]:px-[16px] [.ui-chat-community_&]:shadow-[0_1px_0_var(--border)] [.ui-chat-community_&]:border-b-0", className)} {...rest}>
      {onBack && (
        <button type="button" className="flex-none inline-grid place-items-center w-[32px] h-[32px] mr-[-4px] border-0 rounded-full bg-transparent text-text-2 cursor-pointer hover:bg-surface-hover [@container(min-width:_561px)]:[.ui-chat_&]:hidden" aria-label={backLabel} onClick={onBack}>
          <Icon name="chevronLeft" size={20} />
        </button>
      )}
      {avatar && <span className="flex-none inline-flex">{avatar}</span>}
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="font-[650] whitespace-nowrap overflow-hidden text-ellipsis">{name}</span>
        {status && <span className="text-xs text-text-3">{status}</span>}
      </span>
      {actions && <span className="flex-none flex gap-[6px]">{actions}</span>}
    </header>
  );
});

/** Ronde knop voor in de ChatHeader of de ChatInput. */
export const ChatAction = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function ChatAction({ className, type = "button", ...rest }, ref) {
    return <button ref={ref} type={type} className={cn("inline-grid place-items-center w-[36px] h-[36px] flex-none border-0 rounded-full bg-[color:color-mix(in_srgb,_var(--text)_6%,_transparent)] text-text-2 cursor-pointer [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] hover:bg-[color:color-mix(in_srgb,_var(--text)_11%,_transparent)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-chat-input-slot_&]:w-[32px] [.ui-chat-input-slot_&]:h-[32px] [.ui-chat-input-slot_&]:bg-transparent motion-reduce:[transition:none]", className)} {...rest} />;
  }
);

/* ------------------------------------------------------------------ */
/* Berichten                                                           */
/* ------------------------------------------------------------------ */

export interface ChatMessagesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Springt bij nieuwe berichten naar beneden (standaard aan). */
  autoScroll?: boolean;
}

/** ChatMessages — scrollvlak met de berichten; springt naar het nieuwste bericht. */
export const ChatMessages = React.forwardRef<HTMLDivElement, ChatMessagesProps>(function ChatMessages(
  { autoScroll = true, className, children, ...rest },
  ref
) {
  const eigen = React.useRef<HTMLDivElement | null>(null);
  const aantal = React.Children.count(children);

  React.useEffect(() => {
    const node = eigen.current;
    if (autoScroll && node) node.scrollTop = node.scrollHeight;
  }, [autoScroll, aantal]);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      role="log"
      aria-live="polite"
      className={cn("flex-1 min-h-0 overflow-y-auto flex flex-col gap-[4px] py-[16px] px-[18px] bg-[color:var(--lui-chat-wall)] [.ui-chat-messenger_&]:[background-image:radial-gradient(color-mix(in_srgb,_var(--text)_7%,_transparent)_1.2px,_transparent_1.6px)] [.ui-chat-messenger_&]:[background-size:18px_18px] [.ui-chat-workspace_&]:gap-[2px] [.ui-chat-workspace_&]:py-[16px] [.ui-chat-workspace_&]:px-[22px] [.ui-chat-community_&]:gap-0 [.ui-chat-community_&]:py-[12px] [.ui-chat-community_&]:px-0", className)}
      {...rest}
    >
      {children}
    </div>
  );
});

/** Dagscheiding als pilletje in het midden: "Vandaag". */
export const ChatDay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function ChatDay(
  { className, ...rest },
  ref
) {
  return <div ref={ref} role="separator" className={cn("self-center m-[10px_0_6px] py-[4px] px-[12px] rounded-sm bg-surface text-text-3 shadow-xs text-xs font-semibold [.ui-chat-community_&]:self-stretch [.ui-chat-community_&]:m-[14px_16px_6px] [.ui-chat-community_&]:p-0 [.ui-chat-community_&]:bg-none [.ui-chat-community_&]:shadow-none [.ui-chat-community_&]:flex [.ui-chat-community_&]:items-center [.ui-chat-community_&]:gap-[10px] [.ui-chat-community_&]:text-[11px] [.ui-chat-community_&]:before:content-[''] [.ui-chat-community_&]:before:flex-1 [.ui-chat-community_&]:before:h-[1px] [.ui-chat-community_&]:before:bg-border [.ui-chat-community_&]:after:content-[''] [.ui-chat-community_&]:after:flex-1 [.ui-chat-community_&]:after:h-[1px] [.ui-chat-community_&]:after:bg-border", className)} {...rest} />;
});

export type ChatReceipt = "sending" | "sent" | "delivered" | "read";

const RECEIPT_LABEL: Record<ChatReceipt, string> = {
  sending: "Wordt verzonden",
  sent: "Verzonden",
  delivered: "Afgeleverd",
  read: "Gelezen",
};

function ReceiptIcon({ receipt }: { receipt: ChatReceipt }) {
  const icoon = receipt === "sending" ? "clock" : receipt === "sent" ? "check" : "checks";
  return (
    <span className={cn("inline-flex flex-none [.ui-bubble-head_&]:self-center", receipt === "read" && "text-[color:var(--lui-chat-read)] [.ui-bubble-meta_&]:opacity-[1]")} data-receipt={receipt}>
      <Icon name={icoon} size={15} aria-hidden="true" />
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">{RECEIPT_LABEL[receipt]}</span>
    </span>
  );
}

export interface ChatBubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** "me" rechts, "them" links. */
  from?: "me" | "them";
  time?: React.ReactNode;
  /** Vinkjes bij je eigen bericht. */
  receipt?: ChatReceipt;
  /** Naam boven de tekst, voor groepsgesprekken. */
  author?: React.ReactNode;
  /** Staartje naar de afzender; zet uit voor het 2e, 3e … bericht na elkaar. */
  tail?: boolean;
  /** Bijlage of afbeelding boven de tekst. */
  media?: React.ReactNode;
  /** Avatar naast het bericht; enkel getoond in de looks "workspace" en "community". */
  avatar?: React.ReactNode;
}

/** ChatBubble — één bericht, met tijd en vinkjes rechtsonder in de bel. */
export const ChatBubble = React.forwardRef<HTMLDivElement, ChatBubbleProps>(function ChatBubble(
  { from = "them", time, receipt, author, tail = true, media, avatar, className, children, ...rest },
  ref
) {
  const look = React.useContext(ChatLookContext);
  const metKop = MET_KOP.includes(look);
  // Met kop: het eerste bericht van een reeks (tail) krijgt avatar, naam en tijd; de rest schuift mee in.
  const kop = metKop && tail && (author || time);
  const vinkjes = from === "me" && receipt && <ReceiptIcon receipt={receipt} />;

  return (
    <div
      ref={ref}
      data-from={from}
      className={cn("relative max-w-[min(78%,_520px)] flex flex-col gap-[2px] p-[7px_10px_6px] rounded-lg text-base leading-[1.45] [overflow-wrap:anywhere] shadow-xs [.ui-chat-messenger_&]:rounded-sm [.ui-chat-workspace_&]:rounded-xs [.ui-chat-workspace_&]:py-[8px] [.ui-chat-workspace_&]:px-[12px] [.ui-chat-workspace_&]:max-w-[min(72%,_560px)] [.ui-chat-community_&]:self-stretch [.ui-chat-community_&]:max-w-[none] [.ui-chat-community_&]:rounded-none [.ui-chat-community_&]:shadow-none [.ui-chat-community_&]:p-[2px_16px_2px_72px] [.ui-chat-community_&]:leading-[1.5] [.ui-chat-community_&]:hover:bg-[color:color-mix(in_srgb,_var(--text)_4%,_transparent)]", `${KLASSEN_BUBBLE[String(from)] ?? ""}`, tail && "ui-bubble-tail mt-[6px] [.ui-chat-messenger_&]:before:content-[''] [.ui-chat-messenger_&]:before:absolute [.ui-chat-messenger_&]:before:top-0 [.ui-chat-messenger_&]:before:w-[8px] [.ui-chat-messenger_&]:before:h-[12px] [.ui-chat-messenger_&]:before:bg-[color:inherit] [.ui-chat-workspace_&]:mt-[12px] [.ui-chat-community_&]:mt-[14px] [.ui-chat-community_&]:pt-[4px]", metKop && avatar && "", className)}
      {...rest}
    >
      {metKop && tail && avatar && <span className="absolute left-[-46px] top-[2px] inline-flex [.ui-chat-community_&]:left-[16px] [.ui-chat-community_&]:top-[6px]">{avatar}</span>}
      {kop ? (
        <span className="ui-bubble-head flex items-baseline gap-[8px] min-w-0 [.ui-chat-workspace_.ui-bubble-me_&]:justify-end">
          {author && <span className="text-sm font-[650] text-blue [.ui-bubble-head_&]:text-sm [.ui-bubble-head_&]:text-text [.ui-chat-community_.ui-bubble-head_&]:text-base [.ui-chat-community_.ui-bubble-head_&]:font-[650]">{author}</span>}
          {time && <time className="tabular-nums [.ui-bubble-head_&]:text-xs [.ui-bubble-head_&]:text-text-3">{time}</time>}
          {vinkjes}
        </span>
      ) : (
        !metKop && author && <span className="text-sm font-[650] text-blue [.ui-bubble-head_&]:text-sm [.ui-bubble-head_&]:text-text [.ui-chat-community_.ui-bubble-head_&]:text-base [.ui-chat-community_.ui-bubble-head_&]:font-[650]">{author}</span>
      )}
      {media && <div className="m-[-3px_-6px_2px] rounded-sm overflow-hidden [&>img]:block [&>img]:w-full">{media}</div>}
      <div className="">
        {children}
        {!metKop && (time || receipt) && (
          <span className="ui-bubble-meta [float:right] inline-flex items-center gap-[3px] m-[6px_-2px_-3px_12px] leading-[1] text-[11px] opacity-[.72] whitespace-nowrap">
            {time && <time className="tabular-nums [.ui-bubble-head_&]:text-xs [.ui-bubble-head_&]:text-text-3">{time}</time>}
            {vinkjes}
          </span>
        )}
      </div>
    </div>
  );
});

/** Drie bewegende puntjes: de ander typt. */
export const ChatTyping = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function ChatTyping(
  { className, "aria-label": ariaLabel = "Typt…", ...rest },
  ref
) {
  return (
    <div ref={ref} role="status" aria-label={ariaLabel} className={cn("relative max-w-[min(78%,_520px)] flex flex-col gap-[2px] p-[7px_10px_6px] rounded-lg text-base leading-[1.45] [overflow-wrap:anywhere] shadow-xs [.ui-chat-messenger_&]:rounded-sm [.ui-chat-workspace_&]:rounded-xs [.ui-chat-workspace_&]:py-[8px] [.ui-chat-workspace_&]:px-[12px] [.ui-chat-workspace_&]:max-w-[min(72%,_560px)] [.ui-chat-community_&]:self-stretch [.ui-chat-community_&]:max-w-[none] [.ui-chat-community_&]:rounded-none [.ui-chat-community_&]:shadow-none [.ui-chat-community_&]:p-[2px_16px_2px_72px] [.ui-chat-community_&]:leading-[1.5] [.ui-chat-community_&]:hover:bg-[color:color-mix(in_srgb,_var(--text)_4%,_transparent)]", "self-start bg-[color:var(--lui-chat-them)] text-[color:var(--lui-chat-them-text)] [&.ui-bubble-tail]:[border-bottom-left-radius:4px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-top-left-radius:0] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:[border-bottom-left-radius:var(--r-sm)] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:left-[-7px] [.ui-chat-messenger_&]:[&.ui-bubble-tail]:before:[clip-path:polygon(0_0,_100%_0,_100%_100%)] [.ui-chat-workspace_&]:ml-[46px]", "flex-row items-center gap-[4px] py-[12px] px-[14px] [.ui-chat-community_&]:self-start [.ui-chat-community_&]:ml-[72px] [.ui-chat-community_&]:py-[8px] [.ui-chat-community_&]:px-0", className)} {...rest}>
      <span className="w-[7px] h-[7px] rounded-full bg-current opacity-[.4] [animation:lui-chat-typing_1.2s_var(--ease)_infinite] [&:nth-child(2)]:[animation-delay:.15s] [&:nth-child(3)]:[animation-delay:.3s] motion-reduce:[animation:none]" />
      <span className="w-[7px] h-[7px] rounded-full bg-current opacity-[.4] [animation:lui-chat-typing_1.2s_var(--ease)_infinite] [&:nth-child(2)]:[animation-delay:.15s] [&:nth-child(3)]:[animation-delay:.3s] motion-reduce:[animation:none]" />
      <span className="w-[7px] h-[7px] rounded-full bg-current opacity-[.4] [animation:lui-chat-typing_1.2s_var(--ease)_infinite] [&:nth-child(2)]:[animation-delay:.15s] [&:nth-child(3)]:[animation-delay:.3s] motion-reduce:[animation:none]" />
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Invoer                                                              */
/* ------------------------------------------------------------------ */

export interface ChatInputProps extends Omit<React.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Krijgt de tekst bij Enter of een klik op verzenden. */
  onSend: (text: string) => void;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Knoppen links in het veld, bijvoorbeeld emoji. */
  start?: React.ReactNode;
  /** Knoppen rechts in het veld, bijvoorbeeld bijlage of camera. */
  end?: React.ReactNode;
  /** Zonder tekst toont de knop een microfoon en roept hij dit aan. */
  onVoice?: () => void;
  sendLabel?: string;
  voiceLabel?: string;
  disabled?: boolean;
}

/** ChatInput — berichtveld met verzendknop; Enter verzendt. */
export const ChatInput = React.forwardRef<HTMLInputElement, ChatInputProps>(function ChatInput(
  {
    onSend,
    value,
    onValueChange,
    placeholder = "Typ een bericht",
    start,
    end,
    onVoice,
    sendLabel = "Versturen",
    voiceLabel = "Spraakbericht opnemen",
    disabled,
    className,
    ...rest
  },
  ref
) {
  const [internal, setInternal] = React.useState("");
  const tekst = value ?? internal;
  const zetTekst = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  const spraak = Boolean(onVoice) && !tekst.trim();

  return (
    <form
      className={cn("flex items-center gap-[8px] py-[10px] px-[12px] border-t border-solid border-t-border bg-surface [.ui-chat-workspace_&]:border-t-0 [.ui-chat-workspace_&]:bg-[color:var(--lui-chat-wall)] [.ui-chat-workspace_&]:p-[4px_22px_16px] [.ui-chat-community_&]:border-t-0 [.ui-chat-community_&]:bg-[color:var(--lui-chat-wall)] [.ui-chat-community_&]:p-[0_16px_16px]", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (spraak) {
          onVoice?.();
          return;
        }
        const schoon = tekst.trim();
        if (!schoon) return;
        onSend(schoon);
        zetTekst("");
      }}
      {...rest}
    >
      <div className="flex-1 min-w-0 flex items-center gap-[4px] h-[44px] p-[0_6px_0_14px] rounded-full bg-surface-3 focus-within:shadow-ring [.ui-chat-workspace_&]:rounded-xs [.ui-chat-workspace_&]:bg-surface [.ui-chat-workspace_&]:h-[46px] [.ui-chat-workspace_&]:shadow-[inset_0_-2px_0_var(--violet),_var(--sh-xs)] [.ui-chat-community_&]:rounded-md [.ui-chat-community_&]:h-[46px]">
        {start && <span className="ui-chat-input-slot inline-flex items-center gap-[2px] text-text-3">{start}</span>}
        <input
          ref={ref}
          className="flex-1 min-w-0 h-full border-0 outline-none bg-transparent text-base text-text placeholder:text-text-3"
          placeholder={placeholder}
          aria-label={placeholder}
          value={tekst}
          disabled={disabled}
          onChange={(event) => zetTekst(event.target.value)}
        />
        {end && <span className="ui-chat-input-slot inline-flex items-center gap-[2px] text-text-3">{end}</span>}
      </div>
      <button
        type="submit"
        className="flex-none inline-grid place-items-center w-[44px] h-[44px] border-0 rounded-full bg-[color:var(--lui-chat-send)] text-text-inv cursor-pointer [transition:transform_var(--dur)_var(--ease),_opacity_var(--dur)_var(--ease)] [&:hover:not(:disabled)]:[transform:scale(1.05)] disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring [.ui-chat-workspace_&]:w-[40px] [.ui-chat-workspace_&]:h-[40px] [.ui-chat-workspace_&]:rounded-xs [.ui-chat-workspace_&]:bg-transparent [.ui-chat-workspace_&]:text-violet [.ui-chat-workspace_&]:disabled:text-text-3 [.ui-chat-community_&]:bg-transparent [.ui-chat-community_&]:text-[color:var(--lui-chat-send)] [.ui-chat-community_&]:disabled:text-text-3 motion-reduce:[transition:none]"
        disabled={disabled || (!spraak && !tekst.trim())}
        aria-label={spraak ? voiceLabel : sendLabel}
      >
        <Icon name={spraak ? "mic" : "send"} size={18} />
      </button>
    </form>
  );
});
