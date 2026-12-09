import { event } from "./event";
import { extras } from "./extras";

export interface NavPage {
  title: string;
  path: string;
  /** Shown under the title on cards and the page header. Leave out if it would only repeat the title. */
  blurb?: string;
}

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
      { title: "Food Trucks & Pizza", path: "/event/food", blurb: "Food on site and pizza pre-orders." },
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
      { title: "Sign Up", path: "/teams/signup", blurb: "Team fee, payment, and deadlines." },
      { title: "Quick Links", path: "/teams/quick-links", blurb: "Livestream, schedules, venue map, and the manual." },
      { title: "Team Packet", path: "/teams/packet" },
      { title: "Pit Information", path: "/teams/pits", blurb: "What to bring, what to leave, and pit size." },
      { title: "Meet the Teams", path: "/teams/list", blurb: "Last year's teams, plus this year's as they sign up." },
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
      { title: "Sign Up", path: "/volunteers/signup" },
      { title: "Volunteer Packet", path: "/volunteers/packet" },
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
    blurb: "The partners behind WCI '27.",
    tone: "white",
    pages: [{ title: "Become a Sponsor", path: "/sponsors/become", blurb: "Put your name in front of every team." }],
  },
  {
    id: "travel",
    menu: "Travel",
    title: "Travel",
    path: "/travel",
    blurb: "Getting to Tacoma and making a trip of it.",
    tone: "sky",
    pages: [
      { title: "Getting Here", path: "/travel/getting-here", blurb: "Airports, trains, ferries, and transit." },
      { title: "Hotels", path: "/travel/hotels", blurb: "Where to stay." },
      { title: "Nearby Restaurants", path: "/travel/restaurants", blurb: "Where to eat." },
      { title: "Attractions", path: "/travel/attractions", blurb: "What to see and tours." },
      { title: "International Teams", path: "/travel/international", blurb: "Visas and invitation letters." },
    ],
  },
  {
    id: "extras",
    menu: "Extras",
    title: "Extras",
    path: "/extras",
    blurb: "More than matches.",
    tone: "ocean",
    pages: extras.map((e) => ({
      title: e.title,
      path: `/extras/${e.slug}`,
      blurb: e.description ?? "Details announcing soon.",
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
    const index = section.pages.findIndex((p) => p.path === path);
    if (index >= 0) {
      return {
        section,
        page: section.pages[index],
        isHub: false,
        prev: section.pages[index - 1],
        next: section.pages[index + 1],
      };
    }
  }
  throw new Error(`No menu entry for page: ${path}`);
}
