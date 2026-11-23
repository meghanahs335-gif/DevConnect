export type ProjectRole = {
  id: string;
  title: string;
  skillsNeeded: string[];
  openSlots: number;
  filledSlots: number;
};

export type Project = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: "AI & ML" | "Web Apps" | "Mobile & IoT" | "Open Source" | "Web3 / Crypto" | "Game Dev";
  stage: "Idea" | "Prototyping" | "In Development" | "Beta Launch" | "Hackathon";
  author: {
    name: string;
    avatar: string;
    college: string;
    year: string;
    handle: string;
  };
  tags: string[];
  roles: ProjectRole[];
  githubUrl?: string;
  demoUrl?: string;
  starsCount: number;
  membersCount: number;
  createdAt: string;
  isFeatured?: boolean;
};

export type Developer = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  role: string;
  college: string;
  gradYear: string;
  bio: string;
  skills: string[];
  projectsCount: number;
  github?: string;
  linkedin?: string;
  availableForHackathons: boolean;
};
