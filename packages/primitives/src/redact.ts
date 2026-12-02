const SENSITIVE_PATTERN =
  /(?:^|[_\-.]|(?<=[a-z0-9]))(password|passwd|secret|token|api[_-]?key|private[_-]?key|credential|passphrase)(?:$|[_\-.0-9]|[A-Z])/i;

const SAFE_METADATA_PATTERN =
  /(?:[_\-.]|(?<=[a-z]))(length|len|ttl|expiry|expires|timeout|enabled|header|url|path)$/i;

export const REDACTED_TEXT = "[REDACTED]";
export const CIRCULAR_TEXT = "[CIRCULAR]";

export function isSensitiveKey(key: string): boolean {
  if (SAFE_METADATA_PATTERN.test(key)) {
    return false;
  }
  return SENSITIVE_PATTERN.test(key);
}

function redactValue(
  value: unknown,
  keys: ReadonlySet<string> | undefined,
  seen: WeakSet<object>
): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (seen.has(value)) {
    return CIRCULAR_TEXT;
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, keys, seen));
  }

  if (value instanceof Date || value instanceof RegExp) {
    return value;
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    const lowerKey = k.toLowerCase();
    const isExtraSensitive = keys !== undefined && keys.has(lowerKey);
    out[k] =
      isExtraSensitive || isSensitiveKey(lowerKey) ? REDACTED_TEXT : redactValue(v, keys, seen);
  }

  return out;
}

export function redact<T>(value: T): T {
  return redactValue(value, undefined, new WeakSet()) as T;
}

export function createRedactor(extra?: readonly string[]): <T>(value: T) => T {
  if (!extra || extra.length === 0) {
    return redact;
  }

  const keySet = new Set<string>();
  for (const item of extra) {
    keySet.add(item.toLowerCase());
  }

  return function customRedact<T>(value: T): T {
    return redactValue(value, keySet, new WeakSet()) as T;
  };
}
