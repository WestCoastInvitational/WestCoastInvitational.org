// Season facts. Rolling over to next year starts here.
export const event = {
  name: "West Coast Invitational",
  // Curly apostrophe like the logo, and a no-break space so "WCI ’27" never splits across lines.
  short: "WCI ’27",
  dates: "July 10–11, 2027",
  startDate: "2027-07-10",
  doorsOpen: "2027-07-10T08:30:00-07:00",
  season: "BIOBUZZ",
  // In US dollars. Extra robots only if there's space.
  fees: { team: "$75", extraRobot: "$35" },
  // The team signup form closes on this day. If there aren't enough teams by then, it reopens.
  signupCloses: "June 10, 2027",
  copyright: "Copyright © 2026 West Coast Invitational. Run by the WCI team.",
  venue: {
    name: "Foss High School",
    street: "2112 S Tyler St",
    cityLine: "Tacoma, WA 98405",
    city: "Tacoma, WA",
    mapUrl: "https://maps.app.goo.gl/VyxXC6WNBb3Uhb6i6",
    mapEmbed:
      "https://maps.google.com/maps?q=Foss+High+School,+2112+S+Tyler+St,+Tacoma,+WA+98405&z=16&output=embed",
  },
};
