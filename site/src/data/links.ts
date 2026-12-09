// Google Voice line
const phone = "360-340-9307";

export const links = {
  signup: "https://forms.gle/B6iYPDm1uQRsfHyX7",
  volunteerForm: "https://forms.gle/xahH86PPsRmLGXjd9",
  discord: "https://discord.com/invite/JmVjbpxUj3",
  board:
    "https://docs.google.com/forms/d/e/1FAIpQLScWnhZhqJCcpHEJJiMIBqT8Ya7h9Fa6kPnLI3ubsjXa5hTW2g/viewform?usp=header",
  stream: "https://youtube.com/live/VAuyBn-IWAk",
  email: "westcoastinvitationalftc@gmail.com",
  phone,
  phoneUrl: `tel:+1${phone.replaceAll("-", "")}`,
  instagram: "https://www.instagram.com/west.coast.invitational",
  youtube: "https://www.youtube.com/@WestCoastInvitational",
  visas: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html/visa",
  teams2026: "https://ftc-events.firstinspires.org/2025/USWABLOS",
};

// Short URLs people already use. Keep these working.
export const redirects = [
  { from: "signup", to: links.signup },
  { from: "apply", to: links.signup },
  { from: "volunteer", to: links.volunteerForm },
  { from: "board", to: links.board },
  { from: "discord", to: links.discord },
  { from: "stream", to: links.stream },
  { from: "about", to: "/event" },
  { from: "awards", to: "/event/awards" },
  { from: "teamlist", to: "/teams/list" },
];
