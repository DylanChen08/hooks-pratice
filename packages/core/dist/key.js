export function normalizeKey(input, namespace = "default") {
    const raw = typeof input === "string" ? input : stableStringify(input);
    return `${namespace}:${raw.trim().replace(/\s+/g, ":")}`;
}
function stableStringify(value) {
    if (value === null || typeof value !== "object") {
        return String(value);
    }
    if (Array.isArray(value)) {
        return `[${value.map(stableStringify).join(",")}]`;
    }
    return `{${Object.keys(value)
        .sort()
        .map((key) => `${key}:${stableStringify(value[key])}`)
        .join(",")}}`;
}
//# sourceMappingURL=key.js.map