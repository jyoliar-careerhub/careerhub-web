export function isInAppPath(value: unknown): value is string {
  return typeof value === "string" && /^\/(?![\t\n\r]*[/\\])/.test(value);
}
