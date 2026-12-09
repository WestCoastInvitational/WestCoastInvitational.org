// One place to fill in what's still "announcing soon".
// Add `text` to show a sentence, or `url` to show a link. Leave both out and it says "Announcing soon".
// Labels are sentence case, and "signup" is the noun ("Signup deadline"), "sign up" the verb.
export interface SoonItem {
  label: string;
  text?: string;
  url?: string;
}

/** The only wording the site uses for something that isn't ready: sentence case, no period. */
export function soonText(subject?: string) {
  return subject ? `${subject} announcing soon` : "Announcing soon";
}

/** True while an item has neither text nor a link. */
export const isPending = (item: SoonItem) => !item.text && !item.url;

export const soon = {
  days: { label: "Schedule for each day" },
  deadline: { label: "Signup deadline" },
  refund: { label: "Refund policy" },
  teamPacket: { label: "Team information packet" },
  volunteerPacket: { label: "Volunteer information packet" },
  sponsorPacket: { label: "Sponsor packet" },
  opportunities: { label: "Sponsorship opportunities" },
  presenting: { label: "Presenting sponsor" },
  eventSponsors: { label: "Event sponsors" },
  manual: { label: "WCI Competition Manual" },
  playoffDetails: { label: "Alliance and playoff details" },
  awardsManual: { label: "Awards section of the manual" },
  specialAwards: { label: "Special awards" },
  ftcEvents: { label: "FTC Events page" },
  matchSchedule: { label: "Match schedule" },
  judgingSchedule: { label: "Judging schedule" },
  venueMap: { label: "Venue map" },
  merch: { label: "Merch" },
  foodTrucks: { label: "Food trucks" },
  pizza: { label: "Pizza pre-orders" },
  loadIn: { label: "Load-in details" },
  pitBring: { label: "What to bring" },
  pitLeave: { label: "What not to bring" },
  pitSize: { label: "Pit size" },
  volunteerCheckIn: { label: "Volunteer check-in details" },
  volunteerShifts: { label: "Volunteer shift times" },
  attractions: { label: "Attractions" },
  tours: { label: "Tours" },
  workshopSignup: { label: "Workshop signup" },
  currentWorkshops: { label: "Current workshops" },
  workshopSchedule: { label: "Workshop schedule" },
} satisfies Record<string, SoonItem>;

export type SoonId = keyof typeof soon;
