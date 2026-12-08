"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface CommentItem {
  id: string;
  author: string;
  avatar?: string;
  /** Bv. "5 dagen geleden". */
  time?: React.ReactNode;
  text: React.ReactNode;
}

export interface CommentThreadProps extends Omit<React.HTMLAttributes<HTMLElement>, "onSubmit"> {
  comments: CommentItem[];
  /** Wordt aangeroepen met de tekst; voeg zelf de reactie toe aan comments. */
  onSubmit?: (text: string) => void;
  /** Wie er schrijft (voor de foto naast het tekstvak). */
  user?: { name: string; avatar?: string };
  texts?: Partial<{ label: string; placeholder: string; reset: string; submit: string }>;
}

const initialen = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

function Foto({ naam, src }: { naam: string; src?: string }) {
  return <span className="lui-comments-avatar" aria-hidden="true">{src ? <img src={src} alt="" /> : initialen(naam)}</span>;
}

/**
 * CommentThread — tekstvak met Wissen en Reageren, en daaronder de reacties met foto, naam en tijd.
 * Een nieuwe reactie schuift er zacht in. Ctrl+Enter (of ⌘+Enter) verstuurt.
 */
export const CommentThread = React.forwardRef<HTMLElement, CommentThreadProps>(function CommentThread(
  { comments, onSubmit, user, texts, className, ...rest },
  ref
) {
  const t = { label: "Reacties", placeholder: "Schrijf een reactie…", reset: "Wissen", submit: "Reageren", ...texts };
  const [tekst, setTekst] = React.useState("");
  const eerste = React.useRef(new Set(comments.map((c) => c.id)));
  const id = React.useId();
  const verstuur = () => {
    const schoon = tekst.trim();
    if (!schoon) return;
    onSubmit?.(schoon);
    setTekst("");
  };

  return (
    <section ref={ref} className={cn("lui-comments", className)} aria-label={t.label} {...rest}>
      {onSubmit && (
        <form
          className="lui-comments-form"
          onSubmit={(e) => {
            e.preventDefault();
            verstuur();
          }}
        >
          {user && <Foto naam={user.name} src={user.avatar} />}
          <div className="lui-comments-box">
            <label className="lui-sr-only" htmlFor={`${id}-tekst`}>
              {t.placeholder}
            </label>
            <textarea
              id={`${id}-tekst`}
              className="lui-comments-input"
              value={tekst}
              placeholder={t.placeholder}
              rows={2}
              onChange={(e) => setTekst(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  verstuur();
                }
              }}
            />
            <div className="lui-comments-actions">
              <button type="button" className="lui-comments-btn" onClick={() => setTekst("")} disabled={!tekst}>
                {t.reset}
              </button>
              <button type="submit" className="lui-comments-btn" data-primary="" disabled={!tekst.trim()}>
                {t.submit}
              </button>
            </div>
          </div>
        </form>
      )}
      <ul className="lui-comments-list">
        {comments.map((c) => (
          <li key={c.id} className="lui-comment" data-new={eerste.current.has(c.id) ? undefined : ""}>
            <Foto naam={c.author} src={c.avatar} />
            <div className="lui-comment-body">
              <p className="lui-comment-head">
                <strong>{c.author}</strong>
                {c.time && <span>{c.time}</span>}
              </p>
              <div className="lui-comment-text">{c.text}</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
