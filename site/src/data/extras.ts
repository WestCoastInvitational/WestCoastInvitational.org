import { soon, isPending, type SoonId } from "./soon";

// Every extra here has a page at /extras/<slug>, a spot in the Extras menu, and a name in the lineup on /extras.
// Until it has `details` (or one of its `items` in soon.ts is filled in), its page says "announcing soon" and
// the menus show it muted, the same as Food Trucks & Pizza. Write the details and it shows as ready everywhere.
export interface Extra {
  slug: string;
  title: string;
  /** Size in the lineup on the Extras page: 1 is biggest. */
  tier: 1 | 2 | 3;
  /** One line for the menu and the top of its page. */
  description?: string;
  /** What it is, when, and where: one string per paragraph. Adding this marks the extra as ready. */
  details?: string[];
  /** "Announcing soon" items to list on its page (from soon.ts). */
  items?: SoonId[];
  /** Has its own file in src/pages/extras, like photos.astro, instead of the shared page. */
  ownPage?: true;
}

export const extras: Extra[] = [
  { slug: "photos", title: "Photos", tier: 1, description: "Photos from past WCIs, by year.", ownPage: true },
  { slug: "workshops", title: "Workshops", tier: 1, items: ["workshopSignup", "currentWorkshops", "workshopSchedule"] },
  { slug: "team-social", title: "Team Social", tier: 1 },
  { slug: "theme-days", title: "Theme Days", tier: 2 },
  { slug: "coffee-with-mentors", title: "Coffee with Mentors", tier: 2 },
  { slug: "alumni-banquet", title: "Alumni Banquet", tier: 3 },
  { slug: "parades", title: "Parade of Teams", tier: 3 },
  { slug: "demo-teams", title: "Demo Teams", tier: 3 },
  { slug: "student-ambassadors", title: "Student Ambassadors", tier: 3 },
];

/** Whether an extra's page has anything on it yet besides "announcing soon". */
export const isReady = (extra: Extra) =>
  Boolean(extra.ownPage || extra.details?.length || extra.items?.some((id) => !isPending(soon[id])));

export const extraPath = (extra: Extra) => `/extras/${extra.slug}`;
