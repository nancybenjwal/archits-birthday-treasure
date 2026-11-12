import { useEffect, useRef, useState, useId } from "react";
import * as C from "./content";
export function InventoryIcon({ kind }: { kind: "book" | "map" }) {
  return (
    <svg className="inventory-icon" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      {kind === "book" ? (
        <>
          <path
            d="M7 4h18v23H8a3 3 0 0 1-3-3V7a3 3 0 0 1 2-3Z"
            fill="#81512f"
            stroke="#59402c"
            strokeWidth="1.5"
          />
          <path
            d="M9 5v19M8 24h17v4H8a2 2 0 1 1 0-4Z"
            fill="#f4dfb5"
            stroke="#59402c"
            strokeWidth="1.5"
          />
          <path d="M13 10h8m-8 4h6" stroke="#eac67b" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d="m4 6 5-2 5 2 5-2 9 3-2 5 2 6-3 3 1 6-7-2-5 3-5-2-6 1 2-7-2-5Z"
            fill="#f0d29a"
            stroke="#957344"
            strokeWidth="1.5"
          />
          <path d="m11 7-1 16m10-15-2 16" stroke="#bb9a65" strokeWidth="1" />
          <path d="M8 19c3-9 10 6 14-7" stroke="#926344" strokeWidth="1.5" strokeDasharray="2 2" />
          <path d="m20 10 4 4m0-4-4 4" stroke="#9b4a36" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}
export function InventoryOptions({
  onRestartChapter,
  onRestartAdventure,
  onOpeningNote,
  chapter = 1,
}: {
  onRestartChapter: () => void;
  onRestartAdventure: () => void;
  onOpeningNote?: () => void;
  chapter?: 1 | 2;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    root.current?.querySelector<HTMLElement>("[data-options-actions] button")?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      ref={root}
      className="inventory-options"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
        if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          const items = [
              ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
                "[data-options-actions] button",
              ),
            ],
            i = items.indexOf(document.activeElement as HTMLButtonElement);
          e.preventDefault();
          items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="inventory-options-trigger"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((x) => !x)}
      >
        ⋯ Options
      </button>
      {open && (
        <div
          id={id}
          data-options-actions
          role="group"
          aria-label="Adventure options"
          className="inventory-options-panel"
        >
          {onOpeningNote && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpeningNote();
              }}
            >
              Opening note
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              trigger.current?.focus();
              onRestartChapter();
            }}
          >
            {chapter === 1 ? C.restartActions.chapterOne : C.restartActions.chapterTwo}
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              trigger.current?.focus();
              onRestartAdventure();
            }}
          >
            {C.restartActions.entire}
          </button>
        </div>
      )}
    </div>
  );
}

export function BackArrow({
  onClick,
  label,
  className = "",
}: {
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`navigation-arrow ${className}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      ←
    </button>
  );
}
export function Sparkle() {
  return (
    <span className="object-sparkle" aria-hidden="true">
      ✦
    </span>
  );
}
export function KeepsakeIcon({ id }: { id: C.SymbolId }) {
  return (
    <svg viewBox="0 0 48 48" className="keepsake-icon" aria-hidden="true">
      {id === "duck" ? (
        <g stroke="#9c650c" strokeWidth="1.5">
          <path fill="#f6c934" d="M7 29q3-8 12-7a11 11 0 1 1 18-1q8 7 2 15c-7 9-30 6-32-7Z" />
          <path fill="#ffe372" d="M12 29q7 8 15 1q-2 10-11 5Z" />
          <path fill="#ee8b23" d="m35 16 10 3-10 4Z" />
          <circle cx="31" cy="14" r="1.8" fill="#192a35" stroke="none" />
        </g>
      ) : id === "cat" ? (
        <g fill="#fffefa" stroke="#5b6470" strokeWidth="1.5">
          <path d="M30 32q13-3 10 7q-3 7-11 1" fill="none" strokeWidth="3" />
          <path d="M14 27q-6 11 0 16h19q5-5-2-16" />
          <path d="m11 17 1-13 11 7h5l9-7-1 15q5 17-12 17Q6 34 11 17Z" />
          <path d="m15 10 5 4-5 3m16-7-4 4 5 3" fill="#e8bac2" stroke="none" />
          <g fill="#273542" stroke="none">
            <circle cx="18" cy="21" r="1.7" />
            <circle cx="29" cy="21" r="1.7" />
          </g>
          <path d="m22 26 3 2 2-2" fill="#d7929f" />
          <path d="m14 26-7-2m7 5-7 1m25-4 8-2m-8 5 8 1" fill="none" />
        </g>
      ) : id === "mug" ? (
        <g stroke="#8b2026" strokeWidth="2">
          <path d="M33 15q18-3 11 15q-4 7-12 4" fill="none" strokeWidth="5" />
          <path fill="#d93642" d="M8 10h26v26q-1 8-13 8T8 36Z" />
          <ellipse cx="21" cy="10" rx="13" ry="4" fill="#fff0d0" />
          <path d="M12 18v15" stroke="#ff8e96" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : (
        <g strokeWidth="1.5">
          <path
            d="M24 25v20m0-7q-13 1-13-8 8-1 13 8m0 3q12-1 13-9-9 0-13 9"
            fill="#4e8d47"
            stroke="#366332"
          />
          <g fill="#d82d40" stroke="#9a2136">
            <ellipse cx="24" cy="12" rx="7" ry="10" />
            <ellipse cx="15" cy="19" rx="10" ry="7" />
            <ellipse cx="32" cy="19" rx="10" ry="7" />
            <ellipse cx="19" cy="27" rx="7" ry="9" />
            <ellipse cx="29" cy="27" rx="7" ry="9" />
          </g>
          <circle cx="24" cy="21" r="5" fill="#f7c841" stroke="#b88121" />
        </g>
      )}
    </svg>
  );
}
