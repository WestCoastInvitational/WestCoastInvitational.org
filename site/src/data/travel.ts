export interface TravelOption {
  heading: string;
  body: string;
  link?: { label: string; url: string };
}

// Drafted from public sources. Have someone check this before the site goes live.
export const gettingHere: TravelOption[] = [
  {
    heading: "By air",
    body: "Seattle-Tacoma International Airport (SEA) is the nearest major airport. Sound Transit Route 574 runs between the airport and Tacoma Dome Station.",
    link: { label: "Sound Transit", url: "https://www.soundtransit.org" },
  },
  {
    heading: "By train",
    body: "Amtrak stops at Tacoma Dome Station. Sounder commuter trains connect the same station with King Street Station in Seattle.",
    link: { label: "Amtrak", url: "https://www.amtrak.com" },
  },
  {
    heading: "By ferry",
    body: "Washington State Ferries run between Point Defiance in Tacoma and Tahlequah on Vashon Island.",
    link: { label: "Washington State Ferries", url: "https://wsdot.com/ferries" },
  },
  {
    heading: "Around Tacoma",
    body: "Pierce Transit runs local buses, with connections at Tacoma Dome Station.",
    link: { label: "Pierce Transit", url: "https://www.piercetransit.org" },
  },
];

export interface Place {
  name: string;
  address: string;
  /** Google Maps listing. */
  mapUrl: string;
  /** Distance from Foss High School, or the neighborhood. */
  where: string;
  /** Restaurants only: the kind of food and the price range. */
  food?: string;
  notes: string;
}

export interface PlaceGroup {
  title: string;
  intro: string;
  places: Place[];
}

// From the "WCI 2027: Hotels and Restaurants Near Foss High School" doc (Google Maps listings, December 2026).
// Hours and prices change, so recheck these before each season.
export const placesCheckedOn = "December 2026";

export const hotelIntro =
  "No hotels are within walking distance of Foss. The closest is about 2.4 miles away, and most downtown hotels are an 8 to 12 minute drive.";

export const hotels: Place[] = [
  {
    name: "Extended Stay America Suites Tacoma South",
    address: "2120 S 48th St",
    mapUrl: "https://maps.google.com/maps?cid=12503868420997350358",
    where: "2.4 mi, 6 min drive",
    notes: "Budget suites with kitchens, free breakfast, and Wi-Fi. Across from Tacoma Mall.",
  },
  {
    name: "Hilton Garden Inn Tacoma Downtown",
    address: "2102 S C St",
    mapUrl: "https://maps.google.com/maps?cid=12233825784744970202",
    where: "2.7 mi, 8 min drive",
    notes: "Walkable to the Tacoma Dome. Pet-friendly.",
  },
  {
    name: "Courtyard by Marriott Tacoma Downtown",
    address: "1515 Commerce St",
    mapUrl: "https://maps.google.com/maps?cid=3438143968417270915",
    where: "2.8 mi, 8 min drive",
    notes: "On-site restaurant. Near the convention center and public transit.",
  },
  {
    name: "Hotel Murano",
    address: "1320 Broadway",
    mapUrl: "https://maps.google.com/maps?cid=14445592637407191803",
    where: "2.8 mi, 8 min drive",
    notes: "Upscale downtown hotel with a restaurant and bar. Valet parking.",
  },
  {
    name: "Silver Cloud Hotel Tacoma Waterfront",
    address: "2317 Ruston Way",
    mapUrl: "https://maps.google.com/maps?cid=17397484400168353758",
    where: "2.9 mi, 12 min drive",
    notes: "Free breakfast and Wi-Fi, water views, and a gym. No on-site restaurant.",
  },
  {
    name: "Silver Cloud Hotel Tacoma at Point Ruston",
    address: "5125 Grand Loop, Ruston",
    mapUrl: "https://maps.google.com/maps?cid=13230454707288118984",
    where: "4.2 mi, 14 min drive",
    notes: "On the waterfront, with an on-site restaurant and spa. Rental bikes, a movie theater, and shops nearby.",
  },
  {
    name: "Holiday Inn Express & Suites",
    address: "8601 S Hosmer St",
    mapUrl: "https://maps.google.com/maps?cid=919144672223601505",
    where: "4.5 mi, 11 min drive",
    notes: "Indoor pool, fitness center, and free hot breakfast. Close to I-5 but quiet.",
  },
  {
    name: "Hampton Inn & Suites Tacoma",
    address: "8203 S Hosmer St",
    mapUrl: "https://maps.google.com/maps?cid=12356575445374429209",
    where: "South Tacoma, off I-5",
    notes: "Indoor pool and hot tub, kitchenettes, free breakfast, and family rooms.",
  },
];

export const hotelTips = [
  "July is peak travel season around Tacoma. Ask two or three hotels about group rates or a room block well before the event.",
  "Extended Stay, Holiday Inn Express, Hampton Inn, and Silver Cloud Waterfront include free breakfast, which keeps meal costs down for teams.",
];

export const restaurantGroups: PlaceGroup[] = [
  {
    title: "Near Foss",
    intro: "Quick, inexpensive spots within about a mile. Good for a lunch break.",
    places: [
      {
        name: "Kimchi Box",
        address: "4916 Center St",
        mapUrl: "https://maps.google.com/maps?cid=12997152117104742751",
        where: "0.5 mi",
        food: "Fast-casual Korean, $10–20",
        notes: "Counter service. Open Monday to Saturday until 8:30 PM.",
      },
      {
        name: "Fresh Rolls Fircrest",
        address: "4915 Center St",
        mapUrl: "https://maps.google.com/maps?cid=14064818947159367231",
        where: "0.5 mi",
        food: "Vietnamese banh mi and rolls, $10–20",
        notes: "Lots of vegetarian options. Open Monday to Saturday until 7 PM, closed Sunday.",
      },
      {
        name: "Goofy Goose Burgers & Teriyaki",
        address: "3702 6th Ave",
        mapUrl: "https://maps.google.com/maps?cid=3119142743026268290",
        where: "1.2 mi",
        food: "Burgers, teriyaki, and a big menu, $10–20",
        notes: "Family-friendly, with a big parking lot and lots of vegetarian dishes.",
      },
    ],
  },
  {
    title: "For groups",
    intro: "Places that can handle a team or crew dinner. Most don't take reservations, so go early or send a few people ahead.",
    places: [
      {
        name: "Tacoma Pie",
        address: "4417 6th Ave",
        mapUrl: "https://maps.google.com/maps?cid=15752484767546137118",
        where: "Proctor District",
        food: "Detroit-style pizza, $20–30",
        notes: "Big portions and a patio with bocce and ping pong. Busiest Friday and Saturday evenings. No reservations.",
      },
      {
        name: "Engine House Bar & Grill",
        address: "611 N Pine St",
        mapUrl: "https://maps.google.com/maps?cid=17647001071061579083",
        where: "North Tacoma",
        food: "Pizza, burgers, and nachos, $20–30",
        notes: "A family-friendly former firehouse with a free lot and a patio. Gluten-free buns available. No reservations, and busy on weekends.",
      },
      {
        name: "Balcon Express",
        address: "3102 6th Ave",
        mapUrl: "https://maps.google.com/maps?cid=17530846691071608639",
        where: "6th Ave",
        food: "Salvadoran and Mexican, $10–20",
        notes: "Pupusas, burritos, and tacos. Counter service, fast and cheap.",
      },
      {
        name: "Chili Thai University Place",
        address: "7406 27th St W",
        mapUrl: "https://maps.google.com/maps?cid=4655743181171872900",
        where: "University Place",
        food: "Thai, $20–30",
        notes: "Sit-down and good for groups, with lots of vegetarian and vegan dishes. Takes reservations.",
      },
    ],
  },
];
