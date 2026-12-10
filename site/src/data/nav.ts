import { event } from "./event";
import { extras, isReady, extraPath } from "./extras";
import { soon, isPending, type SoonId } from "./soon";

export interface NavPage {
  title: string;
  path: string;
  /** Shown under the title on cards and the page header. Leave out if it would only repeat the title. */
  blurb?: string;
  /**
   * For a page that only says "announcing soon": the soon.ts items it's waiting on. Until one of them
   * gets text or a link, the page stays hidden from navigation (menus, hub cards, and pagers).
   * An empty list means it's waiting on nothing in soon.ts (an extra with no details yet).
   * Delete this once the page has anything else on it.
   */
  waitingOn?: SoonId[];
}

/** True while a page has nothing on it yet but "announcing soon". */
export const isSoon = (page: NavPage) => Boolean(page.waitingOn?.every((id) => isPending(soon[id])));

/** Pages in a section that are ready to show in navigation (hides "announcing soon" pages). */
export const navPages = (section: NavSection) => section.pages.filter((p) => !isSoon(p));

export type Tone = "dusk" | "dusk-2" | "ocean" | "sky" | "paper" | "white";

export interface NavSection extends NavPage {
  id: string;
  menu: string;
  tone: Tone;
  pages: NavPage[];
}

export const sections: NavSection[] = [
  {
    id: "event",
    menu: "Event",
    title: "Event Details",
    path: "/event",
    blurb: `${event.dates} at ${event.venue.name}, ${event.venue.city}.`,
    tone: "dusk-2",
    pages: [
      { title: "Event Schedule", path: "/event/schedule", blurb: "Tentative times, from check-in to closing ceremonies." },
      { title: "Competition Format", path: "/event/format", blurb: "Matches, alliances, and playoffs." },
      { title: "Awards", path: "/event/awards", blurb: "Alliance trophies and the WCI Board Award." },
      { title: "Venue", path: "/event/venue", blurb: "Address, parking, load-in, and maps." },
      { title: "Food Trucks & Pizza", path: "/event/food", blurb: "Food on site and pizza pre-orders.", waitingOn: ["foodTrucks", "pizza"] },
      { title: "Health & Safety", path: "/event/health-safety", blurb: "Emergency numbers and the nearest care." },
    ],
  },
  {
    id: "teams",
    menu: "Teams",
    title: "Team Info",
    path: "/teams",
    blurb: `For teams competing at ${event.short}.`,
    tone: "paper",
    pages: [
      { title: "Team Signup", path: "/teams/signup", blurb: "Team fee, payment, and deadlines." },
      { title: "Quick Links", path: "/teams/quick-links", blurb: "Livestream, schedules, venue map, and the manual." },
      { title: "Team Packet", path: "/teams/packet", waitingOn: ["teamPacket"] },
      { title: "Pit Information", path: "/teams/pits", blurb: "What to bring, what to leave, and pit size.", waitingOn: ["pitBring", "pitLeave", "pitSize"] },
      { title: "Meet the Teams", path: "/teams/list", blurb: "Last year’s teams, plus this year’s as they sign up." },
    ],
  },
  {
    id: "volunteers",
    menu: "Volunteers",
    title: "Volunteers",
    path: "/volunteers",
    blurb: `Help run ${event.short} as a referee, queuer, inspector, emcee, or on setup crew.`,
    tone: "dusk",
    pages: [
      { title: "Volunteer Signup", path: "/volunteers/signup" },
      { title: "Volunteer Packet", path: "/volunteers/packet", waitingOn: ["volunteerPacket"] },
      { title: "Parking & Check-In", path: "/volunteers/parking-check-in", blurb: "Free parking in the Foss lot." },
      { title: "Volunteer Schedule", path: "/volunteers/schedule", blurb: "Arrival and teardown times." },
      { title: "Role Descriptions", path: "/volunteers/roles", blurb: "Key roles (18+) and general roles." },
    ],
  },
  {
    id: "sponsors",
    menu: "Sponsors",
    title: "Sponsors",
    path: "/sponsors",
    blurb: `Who’s backing ${event.short}.`,
    tone: "white",
    pages: [{ title: "Become a Sponsor", path: "/sponsors/become", blurb: "Put your name in front of every team." }],
  },
  {
    id: "travel",
    menu: "Travel",
    title: "Travel",
    path: "/travel",
    blurb: "How to get to Tacoma, where to stay, and where to eat.",
    tone: "sky",
    pages: [
      { title: "Getting Here", path: "/travel/getting-here", blurb: "Airports, trains, and transit." },
      { title: "Hotels", path: "/travel/hotels", blurb: "Where to stay." },
      { title: "Nearby Restaurants", path: "/travel/restaurants", blurb: "Where to eat." },
      { title: "Attractions", path: "/travel/attractions", blurb: "What to see and tours.", waitingOn: ["attractions", "tours"] },
      { title: "International Teams", path: "/travel/international", blurb: "Visas and invitation letters." },
    ],
  },
  {
    id: "extras",
    menu: "Extras",
    title: "Extras",
    path: "/extras",
    blurb: "Workshops, a team social, theme days, and photos from past WCIs.",
    tone: "ocean",
    // Every extra has a page. One with no details yet waits on its soon.ts items, or on nothing listed
    // (an empty waitingOn) when its only missing piece is the details in extras.ts.
    pages: extras.map((e) => ({
      title: e.title,
      path: extraPath(e),
      blurb: e.description,
      waitingOn: isReady(e) ? undefined : (e.items ?? []),
    })),
  },
  {
    id: "contact",
    menu: "Contact",
    title: "Contact Us",
    path: "/contact",
    blurb: "Get in touch with the WCI team.",
    tone: "sky",
    pages: [],
  },
];

// Pages that only say "announcing soon" sort to the bottom of their section data,
// and stay hidden from navigation until they have content.
for (const section of sections) {
  section.pages = [...section.pages.filter((p) => !isSoon(p)), ...section.pages.filter(isSoon)];
}

export interface PageMatch {
  section: NavSection;
  page: NavPage;
  isHub: boolean;
  prev?: NavPage;
  next?: NavPage;
}

/** Finds a page's section and neighbors. Fails the build if a page isn't in the menu. */
export function findPage(path: string): PageMatch {
  for (const section of sections) {
    if (section.path === path) {
      return { section, page: section, isHub: true };
    }
    const page = section.pages.find((p) => p.path === path);
    if (page) {
      const visible = navPages(section);
      const index = visible.indexOf(page);
      return {
        section,
        page,
        isHub: false,
        prev: index > 0 ? visible[index - 1] : undefined,
        next: index >= 0 ? visible[index + 1] : undefined,
      };
    }
  }
  throw new Error(`No menu entry for page: ${path}`);
}
