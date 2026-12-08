"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

interface TreeContextValue {
  open: string[];
  toggle: (value: string) => void;
  selected: string | undefined;
  select: (value: string) => void;
  registreer: (value: string) => void;
  volgorde: React.RefObject<string[]>;
  focus: (value: string) => void;
  /** Slepen en verplaatsen; alleen actief als Tree een onMove heeft. */
  kanVerplaatsen: boolean;
  sleept: string | null;
  setSleept: (value: string | null) => void;
  doel: string | null;
  setDoel: (value: string | null) => void;
  geknipt: string | null;
  knip: (value: string | null, naam?: string) => void;
  verplaats: (bron: string, doel: string, naam?: string, doelNaam?: string) => void;
  magNaar: (bron: string, doel: string) => boolean;
}

const TreeContext = React.createContext<TreeContextValue | null>(null);
const NiveauContext = React.createContext(1);

/** Waarde veilig in een attribuutselector (tussen dubbele aanhalingstekens). */
const esc = (v: string) => v.replace(/["\\]/g, "\\$&");

export interface TreeProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  /** Welke takken openstaan (controlled). */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Welk item geselecteerd is (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Lijnen langs de inspringing. */
  guides?: boolean;
  dense?: boolean;
  /**
   * Maakt items versleepbaar naar een map. Krijgt het verplaatste item en de doelmap;
   * jij past de data aan. Met het toetsenbord: Ctrl+X knipt, Ctrl+V op een map plakt.
   */
  onMove?: (source: string, target: string) => void;
  /** Teksten voor schermlezers bij verplaatsen; {item} en {map} worden ingevuld. */
  moveTexts?: Partial<{ cut: string; moved: string; cancelled: string }>;
}

export interface TreeItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "onSelect"> {
  /** Unieke sleutel van dit item. */
  value: string;
  label: React.ReactNode;
  /** Icoon voor het label; standaard een map of bestand. */
  icon?: React.ReactNode;
  /** Tekst of badge helemaal rechts. */
  trailing?: React.ReactNode;
  disabled?: boolean;
  onSelect?: (value: string) => void;
  /** Lege map die toch iets mag ontvangen bij slepen (takken met kinderen kunnen dat altijd). */
  folder?: boolean;
}

function useTree(waar: string) {
  const context = React.useContext(TreeContext);
  if (!context) throw new Error(`${waar} moet binnen <Tree> staan.`);
  return context;
}

/**
 * Tree — hiërarchische lijst met in- en uitklapbare takken. Pijltjestoetsen
 * lopen door de zichtbare items, links en rechts klappen open en dicht.
 */
export const Tree = React.forwardRef<HTMLUListElement, TreeProps>(function Tree(
  {
    expanded,
    defaultExpanded = [],
    onExpandedChange,
    value,
    defaultValue,
    onValueChange,
    guides = true,
    dense,
    onMove,
    moveTexts,
    className,
    children,
    ...rest
  },
  ref
) {
  const teksten = {
    cut: "{item} geknipt. Ga naar een map en druk Ctrl+V om te plakken, of Escape om te annuleren.",
    moved: "{item} verplaatst naar {map}.",
    cancelled: "Verplaatsen geannuleerd.",
    ...moveTexts,
  };
  const [sleept, setSleept] = React.useState<string | null>(null);
  const [doel, setDoel] = React.useState<string | null>(null);
  const [geknipt, setGeknipt] = React.useState<string | null>(null);
  const [melding, setMelding] = React.useState("");
  const [open, setOpen] = useControllableState<string[]>({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [selected, setSelected] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });

  const volgorde = React.useRef<string[]>([]);
  const host = React.useRef<HTMLUListElement | null>(null);

  // De volgorde wordt elke render opnieuw opgebouwd door de items zelf.
  volgorde.current = [];

  const context = React.useMemo<TreeContextValue>(
    () => ({
      open,
      toggle: (sleutel) =>
        setOpen((vorige) =>
          vorige.includes(sleutel) ? vorige.filter((x) => x !== sleutel) : [...vorige, sleutel]
        ),
      selected,
      select: setSelected,
      registreer: (sleutel) => {
        if (!volgorde.current.includes(sleutel)) volgorde.current.push(sleutel);
      },
      volgorde,
      focus: (sleutel) => {
        const node = host.current?.querySelector<HTMLElement>(`[data-tree-value="${esc(sleutel)}"]`);
        node?.focus();
      },
      kanVerplaatsen: Boolean(onMove),
      sleept,
      setSleept,
      doel,
      setDoel,
      geknipt,
      knip: (sleutel, naam = "") => {
        setGeknipt(sleutel);
        setMelding(sleutel ? teksten.cut.replace("{item}", naam) : teksten.cancelled);
      },
      verplaats: (bron, naar, naam = "", doelNaam = "") => {
        setGeknipt(null);
        setSleept(null);
        setDoel(null);
        onMove?.(bron, naar);
        setOpen((vorige) => (vorige.includes(naar) ? vorige : [...vorige, naar]));
        setMelding(teksten.moved.replace("{item}", naam).replace("{map}", doelNaam));
      },
      magNaar: (bron, naar) => {
        if (bron === naar) return false;
        // Niet in zichzelf of in een eigen submap.
        const bronRij = host.current?.querySelector(`[data-tree-value="${esc(bron)}"]`);
        const doelRij = host.current?.querySelector(`[data-tree-value="${esc(naar)}"]`);
        const bronItem = bronRij?.parentElement;
        return !(bronItem && doelRij && bronItem.contains(doelRij));
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, selected, setOpen, setSelected, onMove, sleept, doel, geknipt]
  );

  return (
    <TreeContext.Provider value={context}>
      <ul
        ref={(node) => {
          host.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.RefObject<HTMLUListElement | null>).current = node;
        }}
        role="tree"
        data-guides={guides ? "" : undefined}
        data-dense={dense ? "" : undefined}
        className={cn("ui-tree m-0 p-0 list-none text-base", className)}
        {...rest}
      >
        {children}
      </ul>
      {onMove && (
        <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="assertive">
          {melding}
        </span>
      )}
    </TreeContext.Provider>
  );
});

/** Eén tak of blad. Kinderen maken er vanzelf een tak van. */
export const TreeItem = React.forwardRef<HTMLLIElement, TreeItemProps>(function TreeItem(
  { value, label, icon, trailing, disabled, onSelect, folder, className, children, ...rest },
  ref
) {
  const tree = useTree("TreeItem");
  const niveau = React.useContext(NiveauContext);
  const tak = React.Children.count(children) > 0;
  const map = tak || Boolean(folder);
  const naam = typeof label === "string" || typeof label === "number" ? String(label) : value;
  const open = tree.open.includes(value);
  const geselecteerd = tree.selected === value;

  tree.registreer(value);

  const ganaar = (richting: 1 | -1) => {
    const lijst = tree.volgorde.current;
    const index = lijst.indexOf(value);
    const doel = lijst[index + richting];
    if (doel) tree.focus(doel);
  };

  const opToets = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (tree.kanVerplaatsen && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "x") {
      event.preventDefault();
      tree.knip(value, naam);
      return;
    }
    if (tree.kanVerplaatsen && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v") {
      event.preventDefault();
      if (tree.geknipt && map && tree.magNaar(tree.geknipt, value)) {
        const bron = tree.geknipt;
        const bronNaam = tree.volgorde.current?.includes(bron) ? document.querySelector(`[data-tree-value="${esc(bron)}"] [data-tree-label]`)?.textContent ?? bron : bron;
        tree.verplaats(bron, value, bronNaam, naam);
        requestAnimationFrame(() => tree.focus(bron));
      }
      return;
    }
    if (event.key === "Escape" && tree.geknipt) {
      event.preventDefault();
      tree.knip(null);
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        ganaar(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        ganaar(-1);
        break;
      case "ArrowRight":
        event.preventDefault();
        if (tak && !open) tree.toggle(value);
        else if (tak) ganaar(1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        if (tak && open) tree.toggle(value);
        else ganaar(-1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        tree.select(value);
        onSelect?.(value);
        if (tak) tree.toggle(value);
        break;
      default:
        break;
    }
  };

  return (
    <li
      ref={ref}
      role="treeitem"
      aria-expanded={tak ? open : undefined}
      aria-selected={geselecteerd || undefined}
      aria-level={niveau}
      aria-disabled={disabled || undefined}
      className={cn("", className)}
      {...rest}
    >
      <div
        data-tree-value={value}
        tabIndex={disabled ? -1 : 0}
        data-selected={geselecteerd ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-cut={tree.geknipt === value ? "" : undefined}
        data-dragging={tree.sleept === value ? "" : undefined}
        data-drop={tree.doel === value ? "" : undefined}
        draggable={tree.kanVerplaatsen && !disabled ? true : undefined}
        onDragStart={
          tree.kanVerplaatsen
            ? (event) => {
                event.stopPropagation();
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", value);
                tree.setSleept(value);
              }
            : undefined
        }
        onDragEnd={tree.kanVerplaatsen ? () => (tree.setSleept(null), tree.setDoel(null)) : undefined}
        onDragOver={
          tree.kanVerplaatsen && map
            ? (event) => {
                if (!tree.sleept || !tree.magNaar(tree.sleept, value)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                if (tree.doel !== value) tree.setDoel(value);
              }
            : undefined
        }
        onDragLeave={tree.kanVerplaatsen && map ? () => tree.doel === value && tree.setDoel(null) : undefined}
        onDrop={
          tree.kanVerplaatsen && map
            ? (event) => {
                event.preventDefault();
                const bron = tree.sleept ?? event.dataTransfer.getData("text/plain");
                if (!bron || !tree.magNaar(bron, value)) return;
                const bronNaam = document.querySelector(`[data-tree-value="${esc(bron)}"] [data-tree-label]`)?.textContent ?? bron;
                tree.verplaats(bron, value, bronNaam, naam);
              }
            : undefined
        }
        className="ui-tree-row flex items-center gap-[7px] py-[calc(6px_*_var(--density))] pe-[8px] rounded-sm cursor-pointer text-text [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease)] [.ui-tree[data-dense]_&]:py-[calc(3px_*_var(--density))] [.ui-tree[data-dense]_&]:text-sm hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-ring data-[selected]:bg-accent-tint data-[selected]:text-accent-active data-[selected]:font-semibold data-[disabled]:opacity-[.5] data-[disabled]:cursor-not-allowed [&[draggable='true']]:[-webkit-user-drag:element] data-[dragging]:opacity-[.45] data-[cut]:opacity-[.45] data-[drop]:bg-accent-tint data-[drop]:shadow-[inset_0_0_0_1.5px_var(--accent)] data-[drop]:text-accent-active"
        style={{ paddingInlineStart: `${(niveau - 1) * 18 + 8}px` }}
        onKeyDown={opToets}
        onClick={() => {
          if (disabled) return;
          tree.select(value);
          onSelect?.(value);
          if (tak) tree.toggle(value);
        }}
      >
        <span className="grid place-items-center w-[16px] h-[16px] flex-none text-text-3 [transition:transform_var(--dur)_var(--ease)] data-[open]:[transform:rotate(90deg)]" data-open={open ? "" : undefined} aria-hidden="true">
          {tak ? <Icon name="chevronRight" size={14} /> : null}
        </span>
        <span className="inline-flex flex-none text-text-3 [.ui-tree-row[data-selected]_&]:text-accent [.ui-tree-row[data-drop]_&]:text-accent" aria-hidden="true">
          {icon ?? <Icon name={map ? "folder" : "file"} size={15} />}
        </span>
        <span className="ui-tree-label min-w-0 overflow-hidden text-ellipsis whitespace-nowrap [.ui-tree-row[data-cut]_&]:[text-decoration:underline_dashed] [.ui-tree-row[data-cut]_&]:[text-underline-offset:3px]" data-tree-label="">
          {label}
        </span>
        {trailing && <span className="ms-auto text-xs text-text-3">{trailing}</span>}
      </div>

      {tak && open && (
        <NiveauContext.Provider value={niveau + 1}>
          <ul role="group" className="m-0 p-0 list-none relative [.ui-tree[data-guides]_&]:before:content-[''] [.ui-tree[data-guides]_&]:before:absolute [.ui-tree[data-guides]_&]:before:[inset-block:0] [.ui-tree[data-guides]_&]:before:start-[calc(var(--lui-tree-indent,_0px)_+_15px)] [.ui-tree[data-guides]_&]:before:border-s [.ui-tree[data-guides]_&]:before:border-solid [.ui-tree[data-guides]_&]:before:border-s-border">
            {children}
          </ul>
        </NiveauContext.Provider>
      )}
    </li>
  );
});
