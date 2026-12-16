import type { PersonId } from "@/data/qyteza/notifications";
import {
  DEMO_FINANCE_OFFICER,
  DEMO_GUARDIAN,
  DEMO_INSTRUCTOR,
  DEMO_RECEPTIONIST,
  DEMO_STAFF_MEMBER,
} from "@/data/qyteza/sample-data";

type Person = {
  id: PersonId;
  /** Not for the management: the demo invents no name for them, so their role stands alone. */
  name?: string;
  role: string;
  /** Only where they are not those of the name. */
  initials?: string;
  /** Where the work of this person is. */
  page: string;
  /** Says where the one button of the welcome leads. */
  action: string;
  /** The shape that is glad when the person is about to go in: it has to do with their work. */
  course: "futboll" | "matematike" | "kitare" | "pikture";
};

/**
 * Who can be looked over the shoulder in the demo. With a login, the person who comes in takes the place of this list.
 * The first one is shown when nobody is chosen.
 */
export const people: [Person, ...Person[]] = [
  {
    id: "drejtimi",
    role: "Drejtimi i QSK-së",
    initials: "DQ",
    page: "/dashboard/paneli",
    action: "Hap panelin",
    course: "pikture",
  },
  {
    id: "stafi",
    name: DEMO_STAFF_MEMBER,
    role: "Stafi i Qytezës",
    page: "/dashboard/aplikimet",
    action: "Hap aplikimet",
    course: "kitare",
  },
  {
    id: "instruktori",
    name: DEMO_INSTRUCTOR,
    role: "Instruktori",
    page: "/dashboard/prezenca",
    action: "Hap prezencën",
    course: "pikture",
  },
  {
    id: "recepsioni",
    name: DEMO_RECEPTIONIST,
    role: "Recepsioni",
    page: "/dashboard/ambientet",
    action: "Hap kalendarin",
    course: "futboll",
  },
  {
    id: "prindi",
    name: DEMO_GUARDIAN,
    role: "Prindi",
    page: "/prindi",
    action: "Shiko fëmijët e mi",
    course: "matematike",
  },
  {
    id: "financa",
    name: DEMO_FINANCE_OFFICER,
    role: "Financa",
    page: "/dashboard/pagesat",
    action: "Hap pagesat",
    course: "matematike",
  },
  {
    id: "qsk",
    role: "Stafi i QSK-së",
    initials: "SQ",
    page: "/dashboard/kontratat",
    action: "Hap kontratat",
    // The contracts are with the clubs of the sports places.
    course: "futboll",
  },
];

export const personById = (id: unknown): Person => people.find((person) => person.id === id) ?? people[0];

export const personOfPage = (path: string): Person => people.find(({ page }) => path.startsWith(page)) ?? people[0];

/** The way back from a page: the welcome of the person who works there. */
export const welcomeOfPage = (path: string): string => `/?roli=${personOfPage(path).id}`;
