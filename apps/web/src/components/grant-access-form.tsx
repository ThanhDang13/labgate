import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  listRoomAccessContract,
  lookupRoomAccessCandidatesContract
} from "@labgate/contracts-http/access-control";
import type { InferResponse } from "@yasa/dsl-http";
import { z } from "zod";
import { Button } from "@yasa/react-ui/components/ui/button";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import {
  grantAccessOptions,
  lookupCandidatesOptions,
  roomAccessOptions
} from "@labgate/web/lib/tanstack/options/rooms";

const MAX_IDENTIFIERS = 100;
// Leave headroom under the API's 100 requests per minute limit.
const GRANT_SPACING_MS = 650;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const durations = {
  never: null,
  "1h": HOUR,
  "24h": DAY,
  "7d": 7 * DAY,
  "14d": 14 * DAY,
  "30d": 30 * DAY,
  "90d": 90 * DAY
};
const expiryOptions = [
  { label: "Không hết hạn", value: "never" },
  { label: "1 giờ", value: "1h" },
  { label: "24 giờ", value: "24h" },
  { label: "7 ngày", value: "7d" },
  { label: "14 ngày", value: "14d" },
  { label: "30 ngày", value: "30d" },
  { label: "90 ngày", value: "90d" }
];

type Candidate = InferResponse<typeof lookupRoomAccessCandidatesContract>[number];
type Grants = InferResponse<typeof listRoomAccessContract>;
type Entry = {
  identifier: string;
  person?: Candidate;
  status: "Không tìm thấy" | "Trùng lặp" | "Đã có quyền" | "Sẵn sàng" | "Đã cấp" | "Thất bại";
};

function parseIdentifiers(text: string) {
  return text
    .split(/[\s,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

const schema = z.object({
  identifiers: z.string().refine((value) => {
    const count = parseIdentifiers(value).length;
    return count > 0 && count <= MAX_IDENTIFIERS;
  }, `Nhập từ 1 đến ${MAX_IDENTIFIERS} mã sinh viên hoặc email.`),
  expiry: z.enum(["never", "1h", "24h", "7d", "14d", "30d", "90d"])
});
const defaults: z.infer<typeof schema> = { identifiers: "", expiry: "24h" };

function matchCandidates(identifiers: string[], people: Candidate[], grants: Grants): Entry[] {
  const seen = new Set<string>();
  const active = new Set(
    grants
      .filter(({ expiresAt }) => !expiresAt || Date.parse(expiresAt) > Date.now())
      .map(({ userId }) => userId)
  );
  return identifiers.map((identifier) => {
    const person = people.find(({ studentId, email }) =>
      identifier.includes("@")
        ? email.toLowerCase() === identifier.toLowerCase()
        : studentId === identifier
    );
    if (!person) return { identifier, status: "Không tìm thấy" };
    if (seen.has(person.id)) return { identifier, person, status: "Trùng lặp" };
    seen.add(person.id);
    return { identifier, person, status: active.has(person.id) ? "Đã có quyền" : "Sẵn sàng" };
  });
}

export function GrantAccessForm({ roomId, grants }: { roomId: string; grants: Grants }) {
  const queryClient = useQueryClient();
  const lookup = useMutation(lookupCandidatesOptions(roomId));
  // Show results per row and invalidate once after the entire batch.
  const grantAccess = useMutation({ ...grantAccessOptions(roomId), meta: {} });
  const [entries, setEntries] = useState<Entry[]>([]);
  const [duration, setDuration] = useState<keyof typeof durations>("24h");
  const [running, setRunning] = useState(false);
  const cancelled = useRef(false);
  useEffect(
    () => () => {
      cancelled.current = true;
    },
    []
  );
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: schema },
    onSubmit: ({ value }) => {
      const identifiers = parseIdentifiers(value.identifiers);
      setDuration(value.expiry);
      setExpiresAt(null);
      lookup.mutate(
        { identifiers: [...new Set(identifiers)] },
        {
          onSuccess: (people) => setEntries(matchCandidates(identifiers, people, grants))
        }
      );
    }
  });

  const pending = entries.filter(({ status }) => status === "Sẵn sàng" || status === "Thất bại");
  const completed = entries.filter(({ status }) => status === "Đã cấp").length;
  const failures = entries.filter(({ status }) => status === "Thất bại").length;

  async function grant() {
    if (running || !pending.length) return;
    const ms = durations[duration];
    const end = expiresAt ?? (ms ? new Date(Date.now() + ms).toISOString() : null);
    setExpiresAt(end);
    cancelled.current = false;
    setRunning(true);
    try {
      for (const [index, entry] of pending.entries()) {
        if (index) await new Promise((resolve) => setTimeout(resolve, GRANT_SPACING_MS));
        if (cancelled.current) break;
        if (!entry.person) continue;
        const userId = entry.person.id;
        let status: Entry["status"] = "Đã cấp";
        const existing = grants.some(
          (item) =>
            item.userId === userId && (!item.expiresAt || Date.parse(item.expiresAt) > Date.now())
        );
        if (existing) {
          status = "Đã có quyền";
        } else {
          try {
            await grantAccess.mutateAsync({ userId, expiresAt: end });
          } catch {
            status = "Thất bại";
          }
        }
        setEntries((previous) =>
          previous.map((item) => (item === entry ? { ...item, status } : item))
        );
      }
    } finally {
      await queryClient.invalidateQueries({ queryKey: roomAccessOptions(roomId).queryKey });
      setRunning(false);
    }
  }

  if (!entries.length)
    return (
      <form.AppForm>
        <form.Form className="space-y-4">
          <form.AppField name="identifiers">
            {(field) => (
              <field.Textarea
                label="Mã sinh viên hoặc email"
                rows={3}
                disabled={lookup.isPending}
                description="Nhập một người hoặc dán danh sách tối đa 100 người, mỗi dòng một mã hoặc email."
              />
            )}
          </form.AppField>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <form.AppField name="expiry">
              {(field) => (
                <field.Select
                  label="Thời hạn"
                  options={expiryOptions}
                  disabled={lookup.isPending}
                />
              )}
            </form.AppField>
            <form.Submit isPending={lookup.isPending}>Tra cứu</form.Submit>
          </div>
        </form.Form>
      </form.AppForm>
    );

  return (
    <section className="space-y-3">
      <p className="text-sm" aria-live="polite">
        Đã cấp: {completed} · Thất bại: {failures} · Thời hạn:{" "}
        {expiryOptions.find(({ value }) => value === duration)?.label}
      </p>
      <ul className="max-h-72 divide-y overflow-y-auto rounded-lg border px-3">
        {entries.map(({ identifier, person, status }, index) => (
          <li
            key={`${identifier}-${index}`}
            className="flex flex-wrap justify-between gap-2 py-2 text-sm"
          >
            <span className="break-all">
              {person ? `${person.fullname} · ${person.email}` : identifier}
            </span>
            <span className={status === "Thất bại" ? "text-destructive" : "text-muted-foreground"}>
              {status}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-end gap-2">
        {running ? (
          <Button
            variant="outline"
            onClick={() => {
              cancelled.current = true;
            }}
          >
            Dừng sau lượt này
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setEntries([])}>
            Quay lại
          </Button>
        )}
        <Button disabled={running || !pending.length} onClick={grant}>
          {running
            ? "Đang cấp quyền…"
            : failures
              ? `Thử lại (${pending.length})`
              : `Cấp quyền (${pending.length})`}
        </Button>
      </div>
    </section>
  );
}
