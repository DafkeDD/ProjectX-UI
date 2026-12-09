"use client";
import * as React from "react";
import { cn } from "./tw";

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
  return <span className="flex-none grid place-items-center w-[32px] h-[32px] rounded-full overflow-hidden bg-accent-tint text-accent-active text-[12px] font-[750] [&_img]:w-full [&_img]:h-full [&_img]:object-cover" aria-hidden="true">{src ? <img src={src} alt="" /> : initialen(naam)}</span>;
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
    <section ref={ref} className={cn("grid gap-[16px] w-full max-w-[460px] text-text text-sm", className)} aria-label={t.label} {...rest}>
      {onSubmit && (
        <form
          className="flex gap-[10px] items-start"
          onSubmit={(e) => {
            e.preventDefault();
            verstuur();
          }}
        >
          {user && <Foto naam={user.name} src={user.avatar} />}
          <div className="flex-1 min-w-0 grid gap-[8px]">
            <label className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" htmlFor={`${id}-tekst`}>
              {t.placeholder}
            </label>
            <textarea
              id={`${id}-tekst`}
              className="w-full min-h-[64px] py-[8px] px-[10px] border border-solid border-border rounded-md bg-surface text-text [resize:vertical] outline-none [box-sizing:border-box] [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus:border-accent focus:shadow-ring"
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
            <div className="flex justify-end gap-[6px]">
              <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text-2 text-[12.5px] font-[650] cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" onClick={() => setTekst("")} disabled={!tekst}>
                {t.reset}
              </button>
              <button type="submit" className="h-[30px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text-2 text-[12.5px] font-[650] cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" data-primary="" disabled={!tekst.trim()}>
                {t.submit}
              </button>
            </div>
          </div>
        </form>
      )}
      <ul className="list-none m-0 p-0 grid gap-[14px]">
        {comments.map((c) => (
          <li key={c.id} className="flex gap-[10px] data-[new]:[animation:lui-comment-in_.4s_var(--ease-out)] motion-reduce:data-[new]:[animation:none]" data-new={eerste.current.has(c.id) ? undefined : ""}>
            <Foto naam={c.author} src={c.avatar} />
            <div className="min-w-0">
              <p className="m-[0_0_2px] flex gap-[8px] items-baseline text-[13px] [&_span]:text-[12px] [&_span]:text-text-3">
                <strong>{c.author}</strong>
                {c.time && <span>{c.time}</span>}
              </p>
              <div className="leading-[1.5] text-text-2 [overflow-wrap:anywhere]">{c.text}</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
