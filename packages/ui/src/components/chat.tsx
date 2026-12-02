"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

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
          "lui-chat",
          look === "messenger" && "lui-chat-messenger",
          look === "workspace" && "lui-chat-workspace",
          look === "community" && "lui-chat-community",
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
  return <aside ref={ref} className={cn("lui-chat-aside", className)} {...rest} />;
});

/** ChatPane — de rechterkolom: ChatHeader, ChatMessages en ChatInput onder elkaar. */
export const ChatPane = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(function ChatPane(
  { className, ...rest },
  ref
) {
  return <section ref={ref} className={cn("lui-chat-pane", className)} {...rest} />;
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
      <div ref={ref} className={cn("lui-convlist", className)} {...rest}>
        {heading && <div className="lui-convlist-heading">{heading}</div>}
        {searchable && (
          <label className="lui-convlist-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              className="lui-convlist-search-input"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
        <div ref={lijst} role="list" aria-label={ariaLabel} className="lui-convlist-items" onKeyDown={navigeer}>
          {children}
        </div>
        {leeg && <div className="lui-convlist-empty">{emptyMessage}</div>}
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
  const teller = unread ? <span className={cn("lui-conv-unread", muted && "lui-conv-unread-muted")}>{unread}</span> : null;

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
      className={cn("lui-conv", className)}
      onClick={(event) => {
        onClick?.(event);
        context.select(value);
      }}
      {...rest}
    >
      {avatar && <span className="lui-conv-avatar">{avatar}</span>}
      <span className="lui-conv-body">
        <span className="lui-conv-top">
          <span className="lui-conv-name">{name}</span>
          {time && <span className={cn("lui-conv-time", unread && !muted && "lui-conv-time-unread")}>{time}</span>}
          {!tweeRegels && teller}
        </span>
        {tweeRegels && (
          <span className="lui-conv-bottom">
            <span className="lui-conv-preview">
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
    <header ref={ref} className={cn("lui-chat-header", className)} {...rest}>
      {onBack && (
        <button type="button" className="lui-chat-back" aria-label={backLabel} onClick={onBack}>
          <Icon name="chevronLeft" size={20} />
        </button>
      )}
      {avatar && <span className="lui-chat-header-avatar">{avatar}</span>}
      <span className="lui-chat-header-titles">
        <span className="lui-chat-header-name">{name}</span>
        {status && <span className="lui-chat-header-status">{status}</span>}
      </span>
      {actions && <span className="lui-chat-header-actions">{actions}</span>}
    </header>
  );
});

/** Ronde knop voor in de ChatHeader of de ChatInput. */
export const ChatAction = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function ChatAction({ className, type = "button", ...rest }, ref) {
    return <button ref={ref} type={type} className={cn("lui-chat-action", className)} {...rest} />;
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
      className={cn("lui-chat-messages", className)}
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
  return <div ref={ref} role="separator" className={cn("lui-chat-day", className)} {...rest} />;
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
    <span className={cn("lui-chat-receipt", receipt === "read" && "lui-chat-receipt-read")} data-receipt={receipt}>
      <Icon name={icoon} size={15} aria-hidden="true" />
      <span className="lui-sr-only">{RECEIPT_LABEL[receipt]}</span>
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
      className={cn("lui-bubble", `lui-bubble-${from}`, tail && "lui-bubble-tail", metKop && avatar && "lui-bubble-has-avatar", className)}
      {...rest}
    >
      {metKop && tail && avatar && <span className="lui-bubble-avatar">{avatar}</span>}
      {kop ? (
        <span className="lui-bubble-head">
          {author && <span className="lui-bubble-author">{author}</span>}
          {time && <time className="lui-bubble-time">{time}</time>}
          {vinkjes}
        </span>
      ) : (
        !metKop && author && <span className="lui-bubble-author">{author}</span>
      )}
      {media && <div className="lui-bubble-media">{media}</div>}
      <div className="lui-bubble-text">
        {children}
        {!metKop && (time || receipt) && (
          <span className="lui-bubble-meta">
            {time && <time className="lui-bubble-time">{time}</time>}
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
    <div ref={ref} role="status" aria-label={ariaLabel} className={cn("lui-bubble", "lui-bubble-them", "lui-chat-typing", className)} {...rest}>
      <span className="lui-chat-typing-dot" />
      <span className="lui-chat-typing-dot" />
      <span className="lui-chat-typing-dot" />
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
      className={cn("lui-chat-input", className)}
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
      <div className="lui-chat-input-box">
        {start && <span className="lui-chat-input-slot">{start}</span>}
        <input
          ref={ref}
          className="lui-chat-input-field"
          placeholder={placeholder}
          aria-label={placeholder}
          value={tekst}
          disabled={disabled}
          onChange={(event) => zetTekst(event.target.value)}
        />
        {end && <span className="lui-chat-input-slot">{end}</span>}
      </div>
      <button
        type="submit"
        className="lui-chat-send"
        disabled={disabled || (!spraak && !tekst.trim())}
        aria-label={spraak ? voiceLabel : sendLabel}
      >
        <Icon name={spraak ? "mic" : "send"} size={18} />
      </button>
    </form>
  );
});
