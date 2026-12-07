"use client";

import { useState, type ReactNode } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InlineEditableCard({
  label,
  value,
  onSave,
  placeholder,
  multiline = true,
  rows = 3,
  hint,
  display,
  className = "",
  forceEditing = false,
  maxLines = 6,
}: {
  label: string;
  value: string;
  onSave: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  display?: ReactNode;
  className?: string;
  forceEditing?: boolean;
  maxLines?: number;
}) {
  const [editing, setEditing] = useState(false);
  const [original, setOriginal] = useState(value);

  function startEditing() {
    setOriginal(value);
    setEditing(true);
  }

  function cancelEditing() {
    onSave(original);
    setEditing(false);
  }

  function saveEditing() {
    onSave(value.trim());
    setEditing(false);
  }

  if (forceEditing || editing) {
    return (
      <section className={"flex min-w-0 flex-col transition-colors " + (forceEditing ? "gap-2 " : "h-full rounded-xl border border-primary/35 bg-card p-4 ") + className}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <Label className="text-sm font-semibold">{label}</Label>
          {!forceEditing && !multiline && (
            <div className="flex items-center gap-1">
              <Button type="button" size="icon-sm" variant="ghost" aria-label={"Cancel editing " + label} onClick={cancelEditing}><X /></Button>
              <Button type="button" size="icon-sm" aria-label={"Save " + label} onClick={saveEditing}><Check /></Button>
            </div>
          )}
          {!forceEditing && multiline && <Badge variant="outline" className="gap-1 font-normal"><Pencil className="size-3" /> Editing</Badge>}
        </div>
        {multiline ? (
          <textarea
            autoFocus={!forceEditing}
            rows={rows}
            value={value}
            onChange={(event) => onSave(event.target.value)}
            placeholder={placeholder}
            className="max-h-56 min-h-24 w-full resize-none overflow-y-auto rounded-lg border border-input bg-background px-3 py-2.5 text-base leading-6 outline-none md:text-sm transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        ) : (
          <Input
            autoFocus={!forceEditing}
            value={value}
            onChange={(event) => onSave(event.target.value)}
            onFocus={(event) => event.currentTarget.setSelectionRange(0, 0)}
            placeholder={placeholder}
            className="h-10 bg-background text-base md:text-sm"
          />
        )}
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
        {!forceEditing && multiline && (
          <div className="mt-3 flex shrink-0 justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={cancelEditing}>Cancel</Button>
            <Button type="button" size="sm" onClick={saveEditing}><Check /> Done</Button>
          </div>
        )}
      </section>
    );
  }

  return (
    <button
      type="button"
      onClick={startEditing}
      aria-label={"Edit " + label}
      className={"group flex h-full w-full min-w-0 flex-col rounded-xl border border-border/80 bg-card p-4 text-left transition-colors duration-150 hover:border-primary/35 hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " + className}
    >
      <span className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold tracking-tight">{label}</span>
        <span className="flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Pencil className="size-3.5" />
        </span>
      </span>
      {display ?? (
        <span
          className={"block overflow-hidden break-words text-sm leading-6 " + (value ? "text-foreground" : "text-muted-foreground")}
          style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: maxLines }}
        >
          {value || placeholder}
        </span>
      )}
    </button>
  );
}
