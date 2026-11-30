import type { Award, RecordRow } from "./types";

export const work: RecordRow[] = [
  {
    period: "2025–now",
    unit: "Sweeping Corporation of America",
    role: "Software Engineer",
    note: "Salesforce, NetSuite and Dayforce middleware; storage for truck-camera images.",
  },
  {
    period: "2022–25",
    unit: "Oxlac Tech LLP",
    role: "Co-founder",
    note: "40+ clients, 10+ mobile apps.",
  },
];

export const study: RecordRow[] = [
  {
    period: "2025–27",
    unit: "University of South Florida",
    role: "MS Computer Engineering",
  },
  {
    period: "2021–25",
    unit: "VIT Chennai",
    role: "BTech Computer Science",
  },
];

export const awards: Award[] = [
  { place: "1st place", name: "Smart-O-Thon Hackathon", when: "June 2023" },
  { place: "2nd place", name: "House of Developers", when: "Nov 2022" },
  { place: "5th place", name: "CyberX Hackathon (Greater Chennai Police)", when: "May 2023" },
];

export const club: RecordRow = {
  period: "2023–24",
  unit: "Tech Researchers Club, VIT Chennai",
  role: "General Secretary",
  note: "The club had 250 members and ran a 600-person AI/ML workshop.",
};
