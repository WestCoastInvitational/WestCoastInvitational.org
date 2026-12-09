export interface Role {
  name: string;
  description: string;
}

export interface RoleGroup {
  title: string;
  intro: string;
  roles: Role[];
}

// Copied from the 2027 volunteer form. If the form's roles change, change them here too.
export const roleGroups: RoleGroup[] = [
  {
    title: "Key roles",
    intro: "For volunteers 18 and older.",
    roles: [
      { name: "FIRST Technical Advisor (FTA)", description: "Helps with technical and field issues." },
      {
        name: "FIRST Technical Advisor Assistant (FTAA)",
        description: "Assists the FTA with field management, robot connection troubleshooting, and keeping matches running on schedule.",
      },
      { name: "Control System Advisor (CSA)", description: "Helps teams with control system issues." },
      { name: "Lead Robot Inspector", description: "Manages the other inspectors and oversees the inspection process." },
      {
        name: "Inspection Manager",
        description: "Organizes inspection logistics and tracks team progress, supporting the Lead Robot Inspector in making sure every robot is ready for competition.",
      },
      {
        name: "Robot Inspector",
        description: "Performs technical checks on robots before matches to make sure they comply with size, safety, and wiring rules.",
      },
      { name: "Field Supervisor", description: "Helps with field setup and maintenance." },
      {
        name: "Scorekeeper",
        description: "Records match results, manages the scoring software, and makes sure tournament data is accurate and uploaded.",
      },
      {
        name: "Head Referee",
        description: "Oversees the referees, makes final rule interpretations, and makes sure every match is officiated consistently and fairly.",
      },
      {
        name: "Technical Director",
        description: "Oversees the A/V production, livestream, and venue technical systems for a high-quality broadcast and presentation.",
      },
      {
        name: "Judge Advisor",
        description: "Manages the judging process, facilitates deliberations, and makes sure all award criteria are applied consistently and fairly.",
      },
      {
        name: "Judge Advisor Assistant (JAA)",
        description: "Assists the Judge Advisor with logistics, organizes team materials, and helps keep the judging schedule on track.",
      },
      {
        name: "Judge",
        description: "Observes team presentations and robot performance to evaluate technical design, community impact, and core values for awards.",
      },
      {
        name: "Lead Queuer",
        description: "Coordinates the flow of teams from the pits to the playing field and keeps matches on schedule.",
      },
      {
        name: "Pit Administrator",
        description: "The main point of contact for teams. Manages the pit area and makes event-wide announcements.",
      },
      {
        name: "Safety Manager",
        description: "Monitors the pits and competition area to make sure everyone wears safety glasses and uses tools safely.",
      },
      {
        name: "Lead Conference Attendant",
        description: "Oversees the conference staff, coordinates speaker schedules, and keeps every breakout session running smoothly and on time.",
      },
    ],
  },
  {
    title: "General roles",
    intro: "Not sure which fits? Choose “Assign me as needed” on the form and we'll find you a spot.",
    roles: [
      {
        name: "Penalty Referee",
        description: "Keeps play fair and safe by watching robot interactions and calling rule infractions throughout the competition.",
      },
      {
        name: "Scoring Referee",
        description: "Tracks each match in real time and makes sure every game element is counted accurately toward a team's final score.",
      },
      {
        name: "Practice Field Attendant",
        description: "Manages the practice field schedule and makes sure teams use the space safely and efficiently to test their robots between matches.",
      },
      {
        name: "Emcee",
        description: "The public voice of the event. Introduces teams and keeps the energy high so the audience stays engaged.",
      },
      {
        name: "Game Announcer",
        description: "Gives play-by-play commentary during matches to help the audience follow the action and highlight key robot moves.",
      },
      {
        name: "Color Desk",
        description: "Gives analysis and fun trivia between matches, keeping the audience engaged and informed about team backgrounds and robot designs.",
      },
      {
        name: "Field Reset",
        description: "Quickly resets game elements on the field between matches to keep the competition on schedule.",
      },
      {
        name: "Queuer",
        description: "Manages the flow of teams from the pits to the competition floor so robots are ready to go as soon as the previous match ends.",
      },
      {
        name: "Event Photographer / Videographer",
        description: "Captures high-quality photos and video of matches, teams, and the venue to document the event and for promotion.",
      },
      {
        name: "Audio/Visual",
        description: "Helps set up and run microphones, screens, and the livestream for high production quality.",
      },
      {
        name: "Conference Attendant",
        description: "Runs the logistics and flow of workshops and breakout sessions, making sure presenters have what they need and attendees know where to go.",
      },
      {
        name: "Field Assembly",
        description: "Helps build the official competition field perimeter and game elements before the tournament starts.",
      },
      {
        name: "Field Disassembly",
        description: "Helps tear down and pack up the competition field and event equipment after the tournament ends.",
      },
    ],
  },
];
