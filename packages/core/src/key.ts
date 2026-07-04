export function normalizeKey(input: unknown, namespace = "default"): string {
  const raw = typeof input === "string" ? input : stableStringify(input);
  return `${namespace}:${raw.trim().replace(/\s+/g, ":")}`;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  return `{${Object.keys(value as Record<string, unknown>)
    .sort()
    .map((key) => `${key}:${stableStringify((value as Record<string, unknown>)[key])}`)
    .join(",")}}`;
}
