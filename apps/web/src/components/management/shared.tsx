"use client";

import { personLabel, shortReference, type DisplayPerson } from "@labgate/web/lib/display-identity";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, Copy, RotateCw, Search, TriangleAlert } from "lucide-react";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Input } from "@yasa/react-ui/components/ui/input";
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

interface ToolbarFilterProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ReadonlyArray<ToolbarFilterOption>;
}

export function ToolbarFilterSelect({ label, value, onValueChange, options }: ToolbarFilterProps) {
  return (
    <div className="lg-filter-field">
      <span aria-hidden="true">{label}:</span>
      <Select
        value={value === "" ? FILTER_ALL_VALUE : value}
        onValueChange={(next) => onValueChange(next === FILTER_ALL_VALUE ? "" : next)}
      >
        <SelectTrigger aria-label={label} className="w-52">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="start"
          className="w-(--radix-select-trigger-width)"
        >
          <SelectItem value={FILTER_ALL_VALUE}>Tất cả</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ToolbarSegmentedFilter({ label, value, onValueChange, options }: ToolbarFilterProps) {
  return (
    <div className="lg-filter-field" role="group" aria-label={label}>
      <span aria-hidden="true">{label}:</span>
      {[{ label: "Tất cả", value: "" }, ...options].map((option) => (
        <Button
          key={option.value}
          type="button"
          variant={value === option.value ? "default" : "outline"}
          aria-pressed={value === option.value}
          onClick={() => onValueChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export function SearchField({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <div className={cn("lg-search", className)}>
      <Search aria-hidden="true" />
      <Input {...props} />
    </div>
  );
}

export function PageHeader({
  title, description, children
}: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="lg-head">
      <div className="min-w-0">
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}

export type StatusTone = "success" | "warning" | "danger" | "neutral";

export function StatusBadge({ label, tone }: { label: string; tone: StatusTone }) {
  return (
    <span className="lg-status" data-tone={tone}>
      {label}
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
