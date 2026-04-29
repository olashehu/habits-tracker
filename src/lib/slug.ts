export function getHabitSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // spaces → hyphen
    .replace(/[^a-z0-9-]/g, ""); // remove non-alphanumeric except hyphen
}
