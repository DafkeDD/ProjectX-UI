"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon, SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Group = { category: string; items: { name: string; title: string; description: string }[] };

const GUIDES = [
  { href: "/docs", title: "Introductie" },
  { href: "/docs/installation", title: "Installatie" },
  { href: "/docs/theming", title: "Theming" },
];

export function Sidebar({ groups }: { groups: Group[] }) {
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // "/" of Ctrl/Cmd+K focust het zoekveld
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          !q ||
          i.title.toLowerCase().includes(q) ||
          i.name.includes(q) ||
          i.description.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.items.length > 0);

  const link = (href: string, title: string) => (
    <Link
      key={href}
      href={href}
      className={cn(
        "block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
        pathname === href && "bg-accent font-medium text-foreground",
      )}
    >
      {title}
    </Link>
  );

  return (
    <aside className="flex flex-col gap-6">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Zoek componenten…"
          aria-label="Zoek componenten"
          className="pl-8"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:block">
          /
        </kbd>
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="-mt-3 flex items-center justify-between rounded-md px-2 py-1.5 text-sm font-medium md:hidden"
      >
        Menu
        <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      <div className={cn("flex-col gap-6 md:flex", open || q ? "flex" : "hidden")}>
      {!q && (
        <div>
          <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Aan de slag</p>
          {GUIDES.map((g) => link(g.href, g.title))}
        </div>
      )}
      {filtered.map((g) => (
        <div key={g.category}>
          <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.category}</p>
          {g.items.map((i) => link(`/docs/components/${i.name}`, i.title))}
        </div>
      ))}
      {q && filtered.length === 0 && (
        <p className="px-2 text-sm text-muted-foreground">Geen componenten gevonden voor “{query}”.</p>
      )}
      </div>
    </aside>
  );
}
