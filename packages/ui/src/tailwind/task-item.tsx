"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { ConfettiBurst } from "./confetti";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TASK_PRIO: Record<string, string> = {
  "none": "[--lui-task-color:transparent]",
  "low": "[--lui-task-color:var(--blue)]",
  "normal": "[--lui-task-color:var(--amber)]",
  "high": "[--lui-task-color:var(--red)]",
};

const KLASSEN_TASK_TAG_2: Record<string, string> = {
  "dot": "w-[7px] h-[7px] rounded-full flex-none",
  "accent": "bg-accent-tint border-accent-border text-accent-active",
  "green": "bg-green-tint border-green-border text-green",
  "amber": "bg-amber-tint border-amber-border text-amber",
  "red": "bg-red-tint border-red-border text-red",
  "blue": "bg-blue-tint border-blue-border text-blue",
  "violet": "bg-violet-tint border-violet-border text-violet",
};

export type TaskPriority = "none" | "low" | "normal" | "high";

export interface TaskMetaTag {
  icon?: React.ReactNode;
  label: React.ReactNode;
  /** Kleur van het label, bv. rood voor een verlopen deadline. */
  tone?: "neutral" | "accent" | "green" | "amber" | "red" | "blue" | "violet";
  /** Gekleurd bolletje vóór het label, bv. de kleur van een lijst. */
  dot?: string;
}

export interface TaskItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  title: React.ReactNode;
  done?: boolean;
  priority?: TaskPriority;
  /** Labels onder de titel: lijst, deadline, herhaling … */
  tags?: TaskMetaTag[];
  /** Voortgang van deeltaken, bv. { done: 2, total: 5 }. */
  progress?: { done: number; total: number };
  /** Wordt aangeroepen bij het aan- of afvinken. */
  onToggle?: (done: boolean) => void;
  /** Klik op de rij zelf. */
  onOpen?: () => void;
  /** Toont een verwijderknop; de rij schuift weg vóór de aanroep. */
  onDelete?: () => void;
  /** Confetti bij het afvinken. */
  celebrate?: boolean;
  /** Extra knoppen rechts. */
  actions?: React.ReactNode;
}

/**
 * TaskItem — één taak in een lijst: afvinken, prioriteit, labels en voortgang
 * van deeltaken. Bij het afvinken springt er confetti uit de knop.
 */
export const TaskItem = React.forwardRef<HTMLDivElement, TaskItemProps>(function TaskItem(
  {
    title,
    done = false,
    priority = "none",
    tags,
    progress,
    onToggle,
    onOpen,
    onDelete,
    celebrate = true,
    actions,
    className,
    children,
    onClick,
    ...rest
  },
  ref
) {
  const [burst, setBurst] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  const wasDone = React.useRef(done);

  React.useEffect(() => {
    if (!wasDone.current && done && celebrate) setBurst(true);
    wasDone.current = done;
  }, [done, celebrate]);

  const remove = () => {
    setRemoving(true);
    window.setTimeout(() => onDelete?.(), 260);
  };

  return (
    <div
      ref={ref}
      data-done={done ? "" : undefined}
      data-removing={removing ? "" : undefined}
      className={cn("ui-task [.ui-tasklist>.ui-task+&]:border-t [.ui-tasklist>.ui-task+&]:border-solid [.ui-tasklist>.ui-task+&]:border-t-border [--lui-task-color:var(--text-3)] relative flex items-start gap-[12px] p-[calc(13px_*_var(--density))_16px_calc(13px_*_var(--density))_18px] bg-surface min-w-0 [transition:background_var(--dur-fast),_opacity_var(--dur),_transform_var(--dur)] data-[removing]:opacity-[0] data-[removing]:[transform:translateX(24px)] data-[removing]:pointer-events-none", `${KLASSEN_TASK_PRIO[String(priority)] ?? ""}`, onOpen && "cursor-pointer hover:bg-surface-hover", className)}
      {...rest}
      // Ná {...rest}: een eigen onClick mag onOpen niet stilzwijgend vervangen.
      onClick={(event) => {
        onClick?.(event);
        onOpen?.();
      }}
    >
      <span className="absolute left-0 top-[8px] bottom-[8px] w-[3px] rounded-[0_3px_3px_0] bg-[color:var(--lui-task-color)]" aria-hidden="true" />

      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? "Vinkje weghalen" : "Afvinken"}
        className="relative flex-none grid place-items-center w-[22px] h-[22px] mt-[1px] border-[1.5px] border-solid border-border-strong rounded-full bg-surface text-accent-fg cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] [&_svg]:opacity-[0] [&_svg]:[transform:scale(.5)] [&_svg]:[transition:opacity_var(--dur-fast),_transform_var(--dur-fast)] hover:border-accent focus-visible:outline-none focus-visible:shadow-ring [.ui-task[data-done]_&]:bg-accent [.ui-task[data-done]_&]:border-accent [.ui-task[data-done]_&]:[&_svg]:opacity-[1] [.ui-task[data-done]_&]:[&_svg]:[transform:none]"
        onClick={(event) => {
          event.stopPropagation();
          onToggle?.(!done);
        }}
      >
        <Icon name="check" size={14} strokeWidth={3} />
        {burst && <ConfettiBurst onDone={() => setBurst(false)} />}
      </button>

      <div className="flex-1 min-w-0 flex flex-col gap-[5px]">
        <div className="text-[14px] font-[550] text-text leading-[1.4] [word-break:break-word] [.ui-task[data-done]_&]:text-text-3 [.ui-task[data-done]_&]:[text-decoration:line-through]">{title}</div>

        {(tags?.length || progress) && (
          <div className="flex flex-wrap items-center gap-[7px]">
            {tags?.map((tag, index) => (
              <span key={index} className={cn("inline-flex items-center gap-[5px] py-[2px] px-[8px] rounded-full bg-surface-3 border border-solid border-border text-[11.5px] font-semibold text-text-3 whitespace-nowrap [&_svg]:w-[13px] [&_svg]:h-[13px]", tag.tone && `${KLASSEN_TASK_TAG_2[String(tag.tone)] ?? ""}`)}>
                {tag.dot && <span className="w-[7px] h-[7px] rounded-full flex-none" style={{ background: tag.dot }} />}
                {tag.icon}
                {tag.label}
              </span>
            ))}

            {progress && progress.total > 0 && (
              <span className="inline-flex items-center gap-[7px] text-[11.5px] font-semibold text-text-3 tabular-nums">
                <span className="block w-[46px] h-[4px] bg-surface-3 rounded-full overflow-hidden [&_i]:block [&_i]:h-full [&_i]:bg-accent [&_i]:rounded-[inherit] [&_i]:[transition:width_var(--dur)_var(--ease-out)]">
                  <i style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                </span>
                {progress.done}/{progress.total}
              </span>
            )}
          </div>
        )}

        {children}
      </div>

      <div className="flex-none flex items-center gap-[2px] opacity-[0] [transition:opacity_var(--dur-fast)] [.ui-task:hover_&]:opacity-[1] [.ui-task:focus-within_&]:opacity-[1] max-[560px]:opacity-[1]" onClick={(event) => event.stopPropagation()}>
        {actions}
        {onOpen && (
          <button type="button" className="grid place-items-center w-[30px] h-[30px] border-0 bg-transparent rounded-xs text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label="Openen" onClick={onOpen}>
            <Icon name="chevronRight" size={16} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="grid place-items-center w-[30px] h-[30px] border-0 bg-transparent rounded-xs text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] focus-visible:outline-none focus-visible:shadow-ring hover:bg-red-tint hover:text-red"
            aria-label="Verwijderen"
            onClick={remove}
          >
            <Icon name="trash" size={15} />
          </button>
        )}
      </div>
    </div>
  );
});

export interface TaskListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rand en schaduw rond de lijst. */
  bordered?: boolean;
}

/** TaskList — container voor TaskItems. */
export const TaskList = React.forwardRef<HTMLDivElement, TaskListProps>(function TaskList(
  { bordered, className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("ui-tasklist flex flex-col min-w-0", bordered && "bg-surface border border-solid border-border rounded-lg shadow-sm overflow-hidden", className)} {...rest} />
  );
});
