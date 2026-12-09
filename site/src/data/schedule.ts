/** Parts of the day the schedule page groups rows under. */
export type SchedulePart = "morning" | "matches" | "evening";

export interface ScheduleItem {
  time: string;
  label: string;
  part: SchedulePart;
}

// Headings for each part of the day, in order. A note shows under its heading.
export const scheduleParts: Record<SchedulePart, { title: string; note?: string }> = {
  morning: {
    title: "Morning",
    note: "Team check-in, robot inspection, and practice matches overlap, so parts of them run at the same time.",
  },
  matches: { title: "Matches" },
  evening: { title: "Evening" },
};

// Tentative. Times are Pacific Time, are estimates, and may change.
// The home, venue, format, and volunteer pages look up times by label, so renaming a label means updating those pages too.
export const schedule: ScheduleItem[] = [
  { time: "7:30–8:00 AM", label: "Volunteers arrive", part: "morning" },
  { time: "8:30 AM", label: "Venue opens", part: "morning" },
  { time: "8:30–9:30 AM", label: "Team check-in", part: "morning" },
  { time: "9:00–10:30 AM", label: "Robot inspection", part: "morning" },
  { time: "9:30–10:30 AM", label: "Practice matches", part: "morning" },
  { time: "10:45–11:30 AM", label: "Opening ceremonies & drivers’ meeting", part: "morning" },
  { time: "11:30 AM–12:00 PM", label: "Qualification matches", part: "matches" },
  { time: "12:00–12:45 PM", label: "Lunch", part: "matches" },
  { time: "12:45–3:45 PM", label: "Qualification matches", part: "matches" },
  { time: "4:00–4:15 PM", label: "Alliance selection", part: "matches" },
  { time: "4:30–6:00 PM", label: "Playoffs", part: "matches" },
  { time: "6:05–6:15 PM", label: "Closing ceremonies", part: "evening" },
  { time: "6:30 PM", label: "Venue closes", part: "evening" },
  { time: "6:30–7:30 PM", label: "Teardown", part: "evening" },
];

/** One row, by its label. Fails the build if the label is gone, so no page can show a stale time. */
export function scheduleItem(label: string): ScheduleItem {
  const item = schedule.find((s) => s.label === label);
  if (!item) throw new Error(`Schedule is missing "${label}"`);
  return item;
}
