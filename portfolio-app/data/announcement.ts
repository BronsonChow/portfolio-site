type Announcement = { text: string; link?: { label: string; href: string } };

const crusade_sheet = { label: "here", href: "/projects/crusade" };

export const announcements: Record<string, Announcement> = {
  "/csc-436/lab-1": { text: "Further development moved ", link: crusade_sheet },
  "/csc-436/lab-2": { text: "Further development moved ", link: crusade_sheet },
  "/csc-436/lab-3": { text: "Further development moved ", link: crusade_sheet },
  "/csc-436/lab-5": { text: "Further development moved ", link: crusade_sheet },
};
