export type NavItem = {
  title: string;
  href: string;
  description?: string;
  icon: string;
  disabled?: boolean;
};

export const site_projects: NavItem[] = [
  {
    title: "Vocaloid Stuff",
    href: "/projects/vocaloid",
    description: "Under construction",
    icon: "",
    disabled: true,
  },
  {
    title: "WH40k Crusade Sheet",
    href: "/projects/crusade",
    description: "Slightly Better Than Spreadsheets",
    icon: "",
    disabled: false,
  },
];

export const ext_projects: NavItem[] = [
  {
    title: "FFXIV Raid Buddy",
    href: "https://xiv-raid.vercel.app/",
    description: "For all of your raiding needs!",
    icon: "",
    disabled: false,
  },
];

export const csc_436: NavItem[] = [
  {
    title: "Lab 1",
    href: "/csc-436/lab-1",
    description: "Static Foundations",
    icon: "",
    disabled: false,
  },
  {
    title: "Lab 2",
    href: "/csc-436/lab-2",
    description: "React Fundamentals",
    icon: "",
    disabled: false,
  },
  {
    title: "Lab 3",
    href: "/csc-436/lab-3",
    description: "Async React",
    icon: "",
    disabled: false,
  },
  {
    title: "Lab 4",
    href: "https://crusheet-api.vercel.app/",
    description: "Express + Supabase API",
    icon: "",
    disabled: false,
  },
  {
    title: "Lab 5",
    href: "/csc-436/lab-5",
    description: "Full-Stack Integration",
    icon: "",
    disabled: false,
  },
];