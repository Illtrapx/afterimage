export function shortHash(value: string) {
  if (value.startsWith("0x") && value.length > 12)
    return value.slice(0, 6) + "…" + value.slice(-4);
  return value;
}
