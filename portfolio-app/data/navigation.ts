import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faReact,
  faHtml5,
} from "@fortawesome/free-brands-svg-icons";
import {
  faArrowsSplitUpAndLeft,
  faDatabase,
  faDragon,
  faLayerGroup,
  faMusic,
  faPersonRifle,
} from "@fortawesome/free-solid-svg-icons";

export type NavItem = {
  title: string;
  href: string;
  description?: string;
  icon?: IconDefinition;
  external?: boolean;
  disabled?: boolean;
};

export const site_projects: NavItem[] = [
  {
    title: "Vocaloid Stuff",
    href: "/projects/vocaloid",
    description: "Under construction",
    icon: faMusic,
    disabled: true,
  },
  {
    title: "WH40k Crusade Sheet",
    href: "/projects/crusade",
    description: "Slightly Better Than Spreadsheets",
    icon: faPersonRifle,
  },
];

export const ext_projects: NavItem[] = [
  {
    title: "FFXIV Raid Buddy",
    href: "https://xiv-raid.vercel.app/",
    description: "For all of your raiding needs!",
    icon: faDragon,
    external: true,
  },
];

export const csc_436: NavItem[] = [
  {
    title: "Lab 1",
    href: "/csc-436/lab-1",
    description: "Static Foundations",
    icon: faHtml5,
  },
  {
    title: "Lab 2",
    href: "/csc-436/lab-2",
    description: "React Fundamentals",
    icon: faReact,
  },
  {
    title: "Lab 3",
    href: "/csc-436/lab-3",
    description: "Async React",
    icon: faArrowsSplitUpAndLeft,
  },
  {
    title: "Lab 4",
    href: "https://crusheet-api.vercel.app/",
    description: "Express + Supabase API",
    icon: faDatabase,
    external: true,
  },
  {
    title: "Lab 5",
    href: "/csc-436/lab-5",
    description: "Full-Stack Integration",
    icon: faLayerGroup,
  },
];