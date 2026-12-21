"use client";

import { personLabel, shortReference, type DisplayPerson } from "@labgate/web/lib/display-identity";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, Copy, RotateCw, TriangleAlert } from "lucide-react";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@yasa/react-ui/components/ui/select";
import { cn } from "@yasa/react-ui/lib/utils";

/**
 * Presentation-only building blocks shared by the management screens
 * (users, readers). No data fetching or mutations live here.
 */

/** Radix Select does not accept "" as an item value, so "all" uses a sentinel. */
const FILTER_ALL_VALUE = "__all__";

export interface ToolbarFilterOption {
  label: string;
  value: string;
}

interface ToolbarFilterSelectProps {
  icon: LucideIcon;
  ariaLabel: string;
  /** Label shown when no value is selected (doubles as the "clear" item). */
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ReadonlyArray<ToolbarFilterOption>;
  className?: string;
}

export function ToolbarFilterSelect({
  icon: Icon,
  ariaLabel,
  placeholder,
  value,
  onValueChange,
  options,
  className
}: ToolbarFilterSelectProps) {
  return (
    <Select
      value={value === "" ? FILTER_ALL_VALUE : value}
      onValueChange={(next) => onValueChange(next === FILTER_ALL_VALUE ? "" : next)}
    >
      <SelectTrigger aria-label={ariaLabel} className={cn("h-8 w-[180px]", className)}>
        <Icon className="text-muted-foreground size-4" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="start"
        className="w-(--radix-select-trigger-width)"
      >
        <SelectItem value={FILTER_ALL_VALUE}>{placeholder}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type StatusTone = "success" | "warning" | "danger" | "neutral";

const STATUS_TONES: Record<StatusTone, { variant: "secondary" | "outline" | "destructive"; dot: string }> = {
  success: { variant: "secondary", dot: "bg-emerald-600 dark:bg-emerald-500" },
  warning: { variant: "outline", dot: "bg-amber-500" },
  danger: { variant: "destructive", dot: "bg-destructive" },
  neutral: { variant: "outline", dot: "bg-muted-foreground/60" }
};

export function StatusBadge({ label, tone }: { label: string; tone: StatusTone }) {
  const styles = STATUS_TONES[tone];

  return (
    <Badge variant={styles.variant} className="gap-1.5">
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", styles.dot)} />
      {label}
    </Badge>
  );
}

export function IconChip({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      className={cn(
        "bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-4",
        className
      )}
    >
      <Icon />
    </span>
  );
}

export function MonoValue({ value, className }: { value: string; className?: string }) {
  return (
    <code
      title={value}
      className={cn(
        "block max-w-[220px] truncate rounded-sm font-mono text-xs select-all",
        className
      )}
    >
      {value}
    </code>
  );
}

/** Compact identifier chip: shortened value, full value on hover, click to copy. */
export function UuidChip({
  value, label, className
}: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const shortened = label ?? shortReference(value);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable; the title attribute still exposes the full value.
    }
  };

  return (
    <button
      type="button"
      title={`${value} (bấm để sao chép)`}
      aria-label={`Sao chép mã ${shortened}`}
      onClick={copy}
      className={cn(
        "bg-muted hover:bg-accent inline-flex h-6 max-w-full items-center gap-1 rounded-sm px-1.5 font-mono text-xs transition-colors",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="text-emerald-600 size-3" aria-hidden="true" />
          <span className="font-sans text-emerald-700 dark:text-emerald-400">Đã sao chép</span>
        </>
      ) : (
        <>
          <span className="truncate">{shortened}</span>
          <Copy className="text-muted-foreground/70 size-3 shrink-0" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

export function PersonLabel({
  person, id
}: { person?: DisplayPerson | null; id: string }) {
  const title = personLabel(person, id);
  const studentId = person?.studentId?.trim();
  if (!person?.fullname.trim() && !studentId) return <UuidChip value={id} label={title} />;
  return (
    <div className="min-w-0">
      <p className="truncate font-medium" title={title}>{title}</p>
      {studentId && studentId !== title && (
        <p className="text-muted-foreground truncate text-xs" title={studentId}>{studentId}</p>
      )}
    </div>
  );
}

interface TableEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
}

export function TableEmptyState({ icon: Icon, title, description, className }: TableEmptyStateProps) {
  return (
    <div
      className={cn(
        "text-muted-foreground flex flex-col items-center justify-center gap-1.5 px-6 py-12 text-center",
        className
      )}
    >
      <div className="bg-muted/60 text-muted-foreground/80 mb-1.5 flex size-10 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-5">
        <Icon />
      </div>
      <p className="text-foreground text-sm font-medium">{title}</p>
      {description ? <p className="max-w-sm text-sm">{description}</p> : null}
    </div>
  );
}

interface TableErrorStateProps {
  title: string;
  description?: string;
  onRetry: () => void;
}

export function TableErrorState({ title, description, onRetry }: TableErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center"
    >
      <div className="bg-destructive/10 text-destructive flex size-10 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-5">
        <TriangleAlert />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        {description ? <p className="text-muted-foreground max-w-sm text-sm">{description}</p> : null}
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RotateCw className="size-4" />
        Thử lại
      </Button>
    </div>
  );
}
