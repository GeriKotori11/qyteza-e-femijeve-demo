import {
  CalendarDays,
  ClipboardList,
  FilePenLine,
  Landmark,
  LayoutDashboard,
  type LucideIcon,
  UserCheck,
  UsersRound,
} from "lucide-react";

export interface NavMainItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Drejtimi i QSK-së",
    items: [
      {
        id: "paneli",
        title: "Paneli",
        url: "/dashboard/paneli",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 2,
    label: "Stafi i Qytezës",
    items: [
      {
        id: "aplikimet",
        title: "Aplikimet",
        url: "/dashboard/aplikimet",
        icon: ClipboardList,
      },
    ],
  },
  {
    id: 3,
    label: "Instruktori",
    items: [
      {
        id: "prezenca",
        title: "Prezenca",
        url: "/dashboard/prezenca",
        icon: UserCheck,
      },
    ],
  },
  {
    id: 4,
    label: "Recepsioni",
    items: [
      {
        id: "ambientet",
        title: "Kalendari i ambienteve",
        url: "/dashboard/ambientet",
        icon: CalendarDays,
      },
    ],
  },
  {
    id: 5,
    label: "Prindi",
    items: [
      {
        id: "prindi",
        title: "Fëmijët e mi",
        url: "/prindi",
        icon: UsersRound,
      },
    ],
  },
  {
    id: 6,
    label: "Financa",
    items: [
      {
        id: "pagesat",
        title: "Pagesat",
        url: "/dashboard/pagesat",
        icon: Landmark,
      },
    ],
  },
  {
    id: 7,
    label: "QSK",
    items: [
      {
        id: "kontratat",
        title: "Kontratat",
        url: "/dashboard/kontratat",
        icon: FilePenLine,
      },
    ],
  },
];
