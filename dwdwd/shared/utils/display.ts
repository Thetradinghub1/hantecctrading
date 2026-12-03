/** Removes sandbox wording from names shown in the interface without changing API values. */
export function cleanDisplayName(value: string): string {
  return value
    .replace(/(^|[\s_-])demo(?=$|[\s_-])/gi, "$1")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
