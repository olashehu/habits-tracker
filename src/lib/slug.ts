export function getHabitSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // replace any sequence of non-alphanumeric with single hyphen
    .replace(/^-+|-+$/g, ""); // remove leading/trailing hyphens
}
