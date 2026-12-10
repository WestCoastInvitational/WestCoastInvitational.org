export interface Role {
  name: string;
  description: string;
}

export interface RoleGroup {
  title: string;
  intro: string;
  roles: Role[];
}

// Roles from the 2027 volunteer form (descriptions reworded). If the form's roles change, change them here too.
export const roleGroups: RoleGroup[] = [
  {
    title: "Key roles",
    intro: "For volunteers 18 and older.",
    roles: [
      { name: "FIRST Technical Advisor (FTA)", description: "Helps with technical and field issues." },
      {
        name: "FIRST Technical Advisor Assistant (FTAA)",
        description: "Helps the FTA run the field, troubleshoot robot connections, and keep matches on schedule.",
      },
      { name: "Control System Advisor (CSA)", description: "Helps teams with control system issues." },
      { name: "Lead Robot Inspector", description: "Runs inspection and manages the other inspectors." },
      {
        name: "Inspection Manager",
        description: "Supports the Lead Robot Inspector by handling inspection logistics and tracking each team’s progress.",
      },
      {
        name: "Robot Inspector",
        description: "Checks robots before matches against the size, safety, and wiring rules.",
      },
      { name: "Field Supervisor", description: "Helps with field setup and maintenance." },
      {
        name: "Scorekeeper",
        description: "Runs the scoring software, records match results, and checks and uploads the tournament data.",
      },
      {
        name: "Head Referee",
        description: "Leads the referees, makes the final call on rule questions, and keeps calls consistent from match to match.",
      },
      {
        name: "Technical Director",
        description: "In charge of A/V production, the livestream, and the venue’s technical systems.",
      },
      {
        name: "Judge Advisor",
        description: "Runs judging, leads deliberations, and makes sure the award criteria are applied the same way to every team.",
      },
      {
        name: "Judge Advisor Assistant (JAA)",
        description: "Helps the Judge Advisor with logistics, organizes team materials, and helps keep judging on schedule.",
      },
      {
        name: "Judge",
        description: "Sits in on team presentations, watches robots compete, and evaluates teams for awards on technical design, community impact, and core values.",
      },
      {
        name: "Lead Queuer",
        description: "Gets teams from the pits to the field and keeps matches on schedule.",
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
        description: "Manages the conference staff and speaker schedules, and keeps breakout sessions on time.",
      },
    ],
  },
  {
    title: "General roles",
    intro: "Not sure which fits? Choose “Assign me as needed” on the form and we’ll find you a spot.",
    roles: [
      {
        name: "Penalty Referee",
        description: "Watches robot interactions during matches and calls rule violations.",
      },
      {
        name: "Scoring Referee",
        description: "Tracks scoring live during each match and makes sure every game element is counted.",
      },
      {
        name: "Practice Field Attendant",
        description: "Runs the practice field schedule and makes sure teams use it safely when testing robots between matches.",
      },
      {
        name: "Emcee",
        description: "Hosts the event on the mic, introduces teams, and keeps the crowd’s energy up.",
      },
      {
        name: "Game Announcer",
        description: "Does play-by-play commentary during matches, calling out key robot moves.",
      },
      {
        name: "Color Desk",
        description: "Talks between matches about the teams and their robot designs, with analysis and trivia.",
      },
      {
        name: "Field Reset",
        description: "Quickly resets the game elements on the field between matches.",
      },
      {
        name: "Queuer",
        description: "Brings teams from the pits to the field so they’re ready as soon as the previous match ends.",
      },
      {
        name: "Event Photographer\u00a0/ Videographer", // no-break space: the slash never starts a line
        description: "Takes photos and video of matches, teams, and the venue for documenting and promoting the event.",
      },
      {
        name: "Audio/Visual",
        description: "Helps set up and run the microphones, screens, and livestream.",
      },
      {
        name: "Conference Attendant",
        description: "Handles logistics for workshops and breakout sessions, gets presenters what they need, and points attendees where to go.",
      },
      {
        name: "Field Assembly",
        description: "Helps build the official field perimeter and game elements before the tournament.",
      },
      {
        name: "Field Disassembly",
        description: "Helps tear down and pack up the field and event equipment after the tournament.",
      },
    ],
  },
];
