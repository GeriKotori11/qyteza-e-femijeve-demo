// ALL made-up content of the demo lives here. No person, phone, price or deadline in this file is real.
import { allContractEntries } from "./contracts";
import { addDays, addHours, DEMO_TODAY, formatSchedule, weekdayIndex } from "./format";
import { bookingPrice } from "./selectors";
import {
  ACTORS,
  type Application,
  type AttendanceMark,
  type BookingStatus,
  type CalendarEntry,
  type Child,
  type ClockTime,
  CONTRACT_ACTORS,
  type Contract,
  type ContractHistoryAction,
  type ContractHistoryEvent,
  type Course,
  type Enrollment,
  type Group,
  type Guardian,
  HISTORY_TEXT,
  type HistoryEvent,
  type IsoDate,
  type IsoDateTime,
  type Payment,
  type Place,
  type QytezaData,
  type Session,
  type StatementLine,
} from "./types";

export const DEMO_GUARDIAN_ID = "elira-hoxha";
export const DEMO_GUARDIAN = "Elira Hoxha";
export const DEMO_INSTRUCTOR = "Arben Kola";
export const DEMO_STAFF_MEMBER = "Mimoza Frashëri";
export const DEMO_RECEPTIONIST = "Ledion Hysa";
export const DEMO_FINANCE_OFFICER = "Blerina Zeqo";

/** Invented. The centre has not decided how long an offer stays open. */
export const DEMO_OFFER_HOURS = 48;
/** Invented. The centre has not decided the payment deadline. */
export const DEMO_PAYMENT_DAYS = 5;

/** What each person has not read yet when the demo starts. The ids are made in notifications.ts. */
export const DEMO_UNREAD_NOTIFICATIONS: readonly string[] = [
  "stafi/A-2026-0143/0",
  "stafi/A-2026-0135/3",
  "stafi/A-2026-0133/4",
  "instruktori/pikture-13-15-2026-12-14/livia-nako",
  "instruktori/pikture-7-9-2026-12-14/rei-dervishi",
  "recepsioni/rezervim-7",
  "recepsioni/rezervim-2",
  "prindi/A-2026-0136/2",
  "financa/rezervim-18",
  "financa/rezervim-5",
  "qsk/K-2026-016/1",
  "qsk/K-2026-017/1",
];

/**
 * Public holidays of the demo, from September 2026 to June 2027. A demo list: the real one is a question to the client.
 * Contracts leave these dates out.
 */
export const DEMO_HOLIDAYS: readonly IsoDate[] = [
  "2026-12-08",
  "2026-12-25",
  "2027-01-01",
  "2027-01-02",
  "2027-03-14",
  "2027-03-22",
  "2027-03-28",
  "2027-05-01",
  "2027-05-02",
];

// Weekly sessions and lessons are repeated over this range. Contracts have their own periods (see `contracts`).
const SCHEDULE_FROM = "2026-12-02";
const SCHEDULE_TO = "2026-12-23";
/** The holidays inside the range: only 8 December. */
const DAYS_OFF: readonly IsoDate[] = DEMO_HOLIDAYS.filter((date) => date >= SCHEDULE_FROM && date <= SCHEDULE_TO);

const phone = (lastTwo: number) => `069 000 00 ${String(lastTwo).padStart(2, "0")}`;

const places: Place[] = [
  { id: "fusha-qytezes", name: "Fusha e Qytezës", kind: "sports", pricePerHour: 2000 },
  { id: "fusha-2", name: "Fusha 2", kind: "sports", pricePerHour: 1800 },
  { id: "palestra-1", name: "Palestra 1", kind: "sports", pricePerHour: 1500 },
  { id: "palestra-2", name: "Palestra 2", kind: "sports", pricePerHour: 1500 },
  { id: "sporti-i-vogel", name: "Sporti i Vogël", kind: "sports", pricePerHour: 1200 },
  { id: "salla-pikture", name: "Salla e pikturës", kind: "room" },
  { id: "salla-muzike", name: "Salla e muzikës", kind: "room" },
  { id: "klasa-1", name: "Klasa 1", kind: "room" },
];

const courses: Course[] = [
  { id: "pikture", name: "Pikturë", category: "Art" },
  { id: "kitare", name: "Kitarë", category: "Muzikë" },
  { id: "matematike", name: "Matematikë", category: "Shkencë" },
  { id: "futboll", name: "Futboll", category: "Sport" },
];

type GroupPlan = Omit<Group, "name" | "scheduleText" | "cycle"> & {
  /** 0 = Monday … 6 = Sunday. */
  weekdays: number[];
  start: ClockTime;
  end: ClockTime;
};

const groupPlans: GroupPlan[] = [
  {
    id: "pikture-4-6",
    courseId: "pikture",
    ageFrom: 4,
    ageTo: 6,
    capacity: 10,
    instructor: DEMO_INSTRUCTOR,
    placeId: "salla-pikture",
    fee: 2500,
    weekdays: [0, 2],
    start: "14:30",
    end: "15:30",
  },
  {
    id: "pikture-7-9",
    courseId: "pikture",
    ageFrom: 7,
    ageTo: 9,
    capacity: 12,
    instructor: DEMO_INSTRUCTOR,
    placeId: "salla-pikture",
    fee: 2500,
    weekdays: [0, 3],
    start: "16:00",
    end: "17:30",
  },
  {
    id: "pikture-10-12",
    courseId: "pikture",
    ageFrom: 10,
    ageTo: 12,
    capacity: 10,
    instructor: DEMO_INSTRUCTOR,
    placeId: "salla-pikture",
    fee: 2500,
    weekdays: [0, 2],
    start: "13:15",
    end: "14:15",
  },
  {
    id: "pikture-13-15",
    courseId: "pikture",
    ageFrom: 13,
    ageTo: 15,
    capacity: 10,
    instructor: DEMO_INSTRUCTOR,
    placeId: "salla-pikture",
    fee: 3000,
    weekdays: [0, 3],
    start: "18:00",
    end: "19:30",
  },
  {
    id: "kitare-8-11",
    courseId: "kitare",
    ageFrom: 8,
    ageTo: 11,
    capacity: 8,
    instructor: "Mirjeta Lumi",
    placeId: "salla-muzike",
    fee: 3500,
    weekdays: [1, 4],
    start: "17:00",
    end: "18:00",
  },
  {
    id: "matematike-8-10",
    courseId: "matematike",
    ageFrom: 8,
    ageTo: 10,
    capacity: 10,
    instructor: "Eduart Prendi",
    placeId: "klasa-1",
    fee: 2000,
    weekdays: [1, 3],
    start: "16:30",
    end: "17:30",
  },
  {
    id: "futboll-5-7",
    courseId: "futboll",
    ageFrom: 5,
    ageTo: 7,
    capacity: 14,
    instructor: "Gjergj Malo",
    placeId: "fusha-qytezes",
    fee: 2000,
    weekdays: [2, 4],
    start: "17:00",
    end: "18:00",
  },
];

const groups: Group[] = groupPlans.map(({ weekdays, start, end, ...group }) => ({
  ...group,
  name: `${group.ageFrom}–${group.ageTo} vjeç`,
  scheduleText: formatSchedule(weekdays, start, end),
  cycle: "Tetor 2026 – janar 2027",
}));

type Family = {
  id: string;
  name: string;
  children: [id: string, name: string, gender: Child["gender"], birthDate: IsoDate][];
};

const families: Family[] = [
  {
    id: DEMO_GUARDIAN_ID,
    name: DEMO_GUARDIAN,
    children: [
      ["ana-hoxha", "Ana Hoxha", "f", "2018-05-14"],
      ["dion-hoxha", "Dion Hoxha", "m", "2021-03-09"],
    ],
  },
  {
    id: "besnik-gjoni",
    name: "Besnik Gjoni",
    children: [
      ["noel-gjoni", "Noel Gjoni", "m", "2018-02-20"],
      ["era-gjoni", "Era Gjoni", "f", "2021-07-11"],
    ],
  },
  { id: "mirela-prifti", name: "Mirela Prifti", children: [["klea-prifti", "Klea Prifti", "f", "2017-09-03"]] },
  { id: "artan-leka", name: "Artan Leka", children: [["ergi-leka", "Ergi Leka", "m", "2018-11-25"]] },
  {
    id: "ornela-shehu",
    name: "Ornela Shehu",
    children: [
      ["amelia-shehu", "Amelia Shehu", "f", "2019-06-18"],
      ["enea-shehu", "Enea Shehu", "m", "2015-01-30"],
    ],
  },
  { id: "gentian-marku", name: "Gentian Marku", children: [["dea-marku", "Dea Marku", "f", "2018-08-07"]] },
  { id: "valbona-dervishi", name: "Valbona Dervishi", children: [["rei-dervishi", "Rei Dervishi", "m", "2019-01-16"]] },
  {
    id: "ilir-basha",
    name: "Ilir Basha",
    children: [
      ["sara-basha", "Sara Basha", "f", "2017-04-22"],
      ["aron-basha", "Aron Basha", "m", "2020-12-02"],
    ],
  },
  { id: "manjola-kristo", name: "Manjola Kristo", children: [["joel-kristo", "Joel Kristo", "m", "2018-10-10"]] },
  { id: "fatmir-cela", name: "Fatmir Çela", children: [["megi-cela", "Megi Çela", "f", "2017-12-20"]] },
  { id: "anila-topalli", name: "Anila Topalli", children: [["kevin-topalli", "Kevin Topalli", "m", "2019-03-28"]] },
  { id: "dritan-zeqiri", name: "Dritan Zeqiri", children: [["ajla-zeqiri", "Ajla Zeqiri", "f", "2018-07-15"]] },
  {
    id: "edlira-bello",
    name: "Edlira Bello",
    children: [
      ["tea-bello", "Tea Bello", "f", "2019-09-09"],
      ["mateo-bello", "Mateo Bello", "m", "2014-06-21"],
    ],
  },
  { id: "skender-lila", name: "Skënder Lila", children: [["arvi-lila", "Arvi Lila", "m", "2018-04-04"]] },
  {
    id: "blerina-muka",
    name: "Blerina Muka",
    children: [
      ["grei-muka", "Grei Muka", "m", "2019-11-02"],
      ["luna-muka", "Luna Muka", "f", "2022-02-14"],
    ],
  },
  { id: "julian-koci", name: "Julian Koçi", children: [["bora-koci", "Bora Koçi", "f", "2020-10-19"]] },
  { id: "rudina-vila", name: "Rudina Vila", children: [["siena-vila", "Siena Vila", "f", "2021-05-27"]] },
  { id: "altin-nasto", name: "Altin Nasto", children: [["roel-nasto", "Roel Nasto", "m", "2022-08-30"]] },
  { id: "migena-dhima", name: "Migena Dhima", children: [["alea-dhima", "Alea Dhima", "f", "2021-11-08"]] },
  { id: "klodian-mane", name: "Klodian Mane", children: [["dori-mane", "Dori Mane", "m", "2020-04-13"]] },
  { id: "enkeleda-sota", name: "Enkeleda Sota", children: [["leon-sota", "Leon Sota", "m", "2019-08-24"]] },
  { id: "petrit-balla", name: "Petrit Balla", children: [["orges-balla", "Orges Balla", "m", "2021-01-05"]] },
  { id: "lindita-gjata", name: "Lindita Gjata", children: [["elisa-gjata", "Elisa Gjata", "f", "2016-03-17"]] },
  { id: "agron-cani", name: "Agron Çani", children: [["denis-cani", "Denis Çani", "m", "2015-07-29"]] },
  { id: "teuta-hasa", name: "Teuta Hasa", children: [["melisa-hasa", "Melisa Hasa", "f", "2014-10-06"]] },
  { id: "sokol-pema", name: "Sokol Pema", children: [["iris-pema", "Iris Pema", "f", "2016-11-21"]] },
  { id: "vjollca-dushku", name: "Vjollca Dushku", children: [["sindi-dushku", "Sindi Dushku", "f", "2013-02-08"]] },
  { id: "luan-bardhi", name: "Luan Bardhi", children: [["erisa-bardhi", "Erisa Bardhi", "f", "2012-05-19"]] },
  { id: "arta-spahiu", name: "Arta Spahiu", children: [["gerti-spahiu", "Gerti Spahiu", "m", "2011-12-28"]] },
  { id: "besa-nako", name: "Besa Nako", children: [["livia-nako", "Livia Nako", "f", "2013-09-12"]] },
  { id: "bujar-toska", name: "Bujar Toska", children: [["kristi-toska", "Kristi Toska", "m", "2012-01-26"]] },
  { id: "majlinda-kapo", name: "Majlinda Kapo", children: [["erik-kapo", "Erik Kapo", "m", "2017-06-30"]] },
  { id: "pellumb-xhafa", name: "Pëllumb Xhafa", children: [["viola-xhafa", "Viola Xhafa", "f", "2016-08-16"]] },
  { id: "sonila-lako", name: "Sonila Lako", children: [["alba-lako", "Alba Lako", "f", "2017-10-27"]] },
  { id: "arjan-bushi", name: "Arjan Bushi", children: [["ema-bushi", "Ema Bushi", "f", "2018-01-12"]] },
  { id: "denada-rista", name: "Denada Rista", children: [["klevis-rista", "Klevis Rista", "m", "2016-12-14"]] },
  { id: "kastriot-mema", name: "Kastriot Mema", children: [["enis-mema", "Enis Mema", "m", "2017-03-05"]] },
  { id: "ledia-ndoni", name: "Ledia Ndoni", children: [["hana-ndoni", "Hana Ndoni", "f", "2018-09-23"]] },
  { id: "genci-polena", name: "Genci Polena", children: [["tomas-polena", "Tomas Polena", "m", "2017-07-07"]] },
];

const guardians: Guardian[] = families.map(({ id, name }, index) => ({ id, name, phone: phone(index + 1) }));

const children: Child[] = families.flatMap((family) =>
  family.children.map(([id, name, gender, birthDate]) => ({ id, name, gender, birthDate, guardianId: family.id })),
);

const SEASON_START = "2026-10-05T09:00";

const groupLists: Record<string, string[]> = {
  "pikture-4-6": ["era-gjoni", "aron-basha", "luna-muka", "bora-koci", "siena-vila", "roel-nasto", "alea-dhima"],
  "pikture-7-9": [
    "noel-gjoni",
    "klea-prifti",
    "ergi-leka",
    "amelia-shehu",
    "dea-marku",
    "rei-dervishi",
    "sara-basha",
    "joel-kristo",
    "megi-cela",
    "kevin-topalli",
    "ajla-zeqiri",
  ],
  "pikture-10-12": ["enea-shehu", "mateo-bello", "elisa-gjata", "denis-cani", "melisa-hasa", "iris-pema"],
  "pikture-13-15": ["sindi-dushku", "erisa-bardhi", "gerti-spahiu", "livia-nako", "kristi-toska"],
  "kitare-8-11": ["klea-prifti", "enea-shehu", "sara-basha", "elisa-gjata", "iris-pema", "viola-xhafa", "erik-kapo"],
  "matematike-8-10": ["megi-cela", "erik-kapo", "viola-xhafa", "ema-bushi", "klevis-rista"],
  "futboll-5-7": [
    "aron-basha",
    "rei-dervishi",
    "kevin-topalli",
    "grei-muka",
    "dori-mane",
    "leon-sota",
    "orges-balla",
    "dion-hoxha",
  ],
};

/** Children who came in through one of the applications below, with the moment staff confirmed them. */
const confirmedLater: Record<string, IsoDateTime> = {
  "kitare-8-11/erik-kapo": "2026-11-09T10:20",
  "futboll-5-7/dion-hoxha": "2026-11-10T09:45",
  "pikture-13-15/kristi-toska": "2026-11-12T12:05",
};

const enrollments: Enrollment[] = Object.entries(groupLists).flatMap(([groupId, childIds]) =>
  childIds.map((childId) => ({
    groupId,
    childId,
    enrolledAt: confirmedLater[`${groupId}/${childId}`] ?? SEASON_START,
  })),
);

// Applications

type Step = (guardianName: string) => HistoryEvent;

const byStaff =
  (at: IsoDateTime, action: HistoryEvent["action"], text: string): Step =>
  () => ({ at, action, by: ACTORS.staff, text });
const byFamily =
  (at: IsoDateTime, action: HistoryEvent["action"], text: string): Step =>
  (guardianName) => ({ at, action, by: guardianName, text });
const byFinance =
  (at: IsoDateTime): Step =>
  () => ({ at, action: "verifyPayment", by: ACTORS.finance, text: HISTORY_TEXT.paymentVerified });

const reviewed = (at: IsoDateTime) => byStaff(at, "startReview", HISTORY_TEXT.reviewStarted);
const approved = (at: IsoDateTime) => byStaff(at, "approveForPayment", HISTORY_TEXT.approved);
const listed = (at: IsoDateTime) => byStaff(at, "addToWaitingList", HISTORY_TEXT.waitingList);
const offered = (at: IsoDateTime) =>
  byStaff(at, "offerNextPlace", HISTORY_TEXT.offered(addHours(at, DEMO_OFFER_HOURS)));
const documentSent = (at: IsoDateTime) => byFamily(at, "sendPaymentDocument", HISTORY_TEXT.documentSent);
const confirmed = (at: IsoDateTime) => byStaff(at, "confirmRegistration", HISTORY_TEXT.registered);

function application(
  number: number,
  childId: string,
  groupId: string,
  submittedAt: IsoDateTime,
  status: Application["status"],
  steps: Step[],
  details: Pick<Application, "infoRequest" | "infoAnswer" | "offerDeadline" | "payment" | "reason"> = {},
): Application {
  const family = families.find((item) => item.children.some(([id]) => id === childId));
  const guardianName = family?.name ?? "";
  return {
    id: `A-2026-${String(number).padStart(4, "0")}`,
    childId,
    groupId,
    submittedAt,
    status,
    ...details,
    history: [byFamily(submittedAt, "apply", HISTORY_TEXT.submitted), ...steps].map((step) => step(guardianName)),
  };
}

function payment(number: number, groupId: string, openedAt: IsoDateTime, documentSentAt?: IsoDateTime): Payment {
  return {
    reference: paymentReference(`A-2026-${String(number).padStart(4, "0")}`),
    amount: groups.find((group) => group.id === groupId)?.fee ?? 0,
    due: addDays(openedAt, DEMO_PAYMENT_DAYS),
    ...(documentSentAt ? { method: "bank" as const, documentSentAt } : {}),
  };
}

/** "A-2026-0142" → "P-2026-0142" */
export function paymentReference(applicationId: string): string {
  return applicationId.replace(/^A/, "P");
}

const CLASS_QUESTION = "Shkruani klasën që ndjek fëmija këtë vit shkollor.";
const AGE_MISMATCH = "Mosha nuk përputhet me grupin.";

const applications: Application[] = [
  application(
    121,
    "erik-kapo",
    "kitare-8-11",
    "2026-11-02T17:35",
    "registered",
    [
      reviewed("2026-11-03T09:10"),
      approved("2026-11-03T09:25"),
      documentSent("2026-11-05T12:40"),
      byFinance("2026-11-06T11:15"),
      confirmed("2026-11-09T10:20"),
    ],
    { payment: payment(121, "kitare-8-11", "2026-11-03T09:25", "2026-11-05T12:40") },
  ),
  application(
    122,
    "dion-hoxha",
    "futboll-5-7",
    "2026-11-03T09:12",
    "registered",
    [
      reviewed("2026-11-04T08:50"),
      approved("2026-11-04T09:05"),
      documentSent("2026-11-05T18:22"),
      byFinance("2026-11-09T13:30"),
      confirmed("2026-11-10T09:45"),
    ],
    { payment: payment(122, "futboll-5-7", "2026-11-04T09:05", "2026-11-05T18:22") },
  ),
  application(
    123,
    "kristi-toska",
    "pikture-13-15",
    "2026-11-04T20:14",
    "registered",
    [
      reviewed("2026-11-05T10:00"),
      approved("2026-11-06T09:30"),
      documentSent("2026-11-09T08:15"),
      byFinance("2026-11-11T14:20"),
      confirmed("2026-11-12T12:05"),
    ],
    { payment: payment(123, "pikture-13-15", "2026-11-06T09:30", "2026-11-09T08:15") },
  ),
  application(
    124,
    "leon-sota",
    "matematike-8-10",
    "2026-11-09T13:48",
    "refused",
    [reviewed("2026-11-10T09:15"), byStaff("2026-11-10T09:30", "refuse", HISTORY_TEXT.refused(AGE_MISMATCH))],
    { reason: AGE_MISMATCH },
  ),
  application(
    125,
    "noel-gjoni",
    "kitare-8-11",
    "2026-11-12T16:05",
    "expired",
    [
      reviewed("2026-11-13T09:40"),
      listed("2026-11-13T09:55"),
      offered("2026-12-09T10:00"),
      () => ({ at: "2026-12-11T10:00", action: "expire", by: ACTORS.system, text: HISTORY_TEXT.offerExpired }),
    ],
    { reason: HISTORY_TEXT.offerExpired },
  ),
  application(
    126,
    "denis-cani",
    "kitare-8-11",
    "2026-11-18T10:05",
    "offered",
    [reviewed("2026-11-19T09:20"), listed("2026-11-19T09:35"), offered("2026-12-14T09:30")],
    { offerDeadline: addHours("2026-12-14T09:30", DEMO_OFFER_HOURS) },
  ),
  application(127, "joel-kristo", "kitare-8-11", "2026-11-20T19:42", "waiting_list", [
    reviewed("2026-11-23T10:10"),
    listed("2026-11-23T10:15"),
  ]),
  application(128, "siena-vila", "futboll-5-7", "2026-11-23T11:30", "cancelled", [
    reviewed("2026-11-24T09:05"),
    byFamily("2026-11-24T17:50", "cancelApplication", HISTORY_TEXT.cancelled),
  ]),
  application(129, "alba-lako", "kitare-8-11", "2026-11-25T14:18", "waiting_list", [
    reviewed("2026-11-26T11:00"),
    listed("2026-11-26T11:10"),
  ]),
  application(130, "ana-hoxha", "pikture-7-9", "2026-11-27T08:41", "waiting_list", [
    reviewed("2026-12-02T09:00"),
    listed("2026-12-02T09:10"),
  ]),
  // The next two arrived in the same minute: the application number decides who is first.
  application(131, "tea-bello", "pikture-7-9", "2026-12-02T10:15", "waiting_list", [
    reviewed("2026-12-03T09:00"),
    listed("2026-12-03T09:05"),
  ]),
  application(132, "arvi-lila", "pikture-7-9", "2026-12-02T10:15", "waiting_list", [
    reviewed("2026-12-03T09:10"),
    listed("2026-12-03T09:15"),
  ]),
  application(
    133,
    "hana-ndoni",
    "matematike-8-10",
    "2026-12-03T15:26",
    "paid_awaiting_staff",
    [
      reviewed("2026-12-04T09:30"),
      approved("2026-12-07T10:00"),
      documentSent("2026-12-09T12:10"),
      byFinance("2026-12-14T11:40"),
    ],
    { payment: payment(133, "matematike-8-10", "2026-12-07T10:00", "2026-12-09T12:10") },
  ),
  application(
    134,
    "enis-mema",
    "matematike-8-10",
    "2026-12-04T21:03",
    "payment_verification",
    [reviewed("2026-12-07T10:20"), approved("2026-12-09T09:15"), documentSent("2026-12-11T13:35")],
    { payment: payment(134, "matematike-8-10", "2026-12-09T09:15", "2026-12-11T13:35") },
  ),
  application(
    135,
    "alea-dhima",
    "futboll-5-7",
    "2026-12-07T09:08",
    "payment_verification",
    [reviewed("2026-12-09T11:00"), approved("2026-12-10T10:30"), documentSent("2026-12-14T12:48")],
    { payment: payment(135, "futboll-5-7", "2026-12-10T10:30", "2026-12-14T12:48") },
  ),
  application(
    136,
    "ana-hoxha",
    "matematike-8-10",
    "2026-12-07T19:20",
    "awaiting_payment",
    [reviewed("2026-12-09T11:30"), approved("2026-12-11T10:30")],
    { payment: payment(136, "matematike-8-10", "2026-12-11T10:30") },
  ),
  application(
    137,
    "bora-koci",
    "futboll-5-7",
    "2026-12-09T12:55",
    "awaiting_payment",
    [reviewed("2026-12-11T09:00"), approved("2026-12-14T09:50")],
    { payment: payment(137, "futboll-5-7", "2026-12-14T09:50") },
  ),
  application(
    138,
    "elisa-gjata",
    "matematike-8-10",
    "2026-12-10T18:31",
    "needs_info",
    [
      reviewed("2026-12-11T12:00"),
      byStaff("2026-12-11T12:10", "requestInfo", HISTORY_TEXT.infoRequested(CLASS_QUESTION)),
    ],
    { infoRequest: CLASS_QUESTION },
  ),
  application(139, "era-gjoni", "futboll-5-7", "2026-12-11T16:44", "under_review", [reviewed("2026-12-14T10:05")]),
  application(
    140,
    "iris-pema",
    "matematike-8-10",
    "2026-12-11T20:17",
    "under_review",
    [
      reviewed("2026-12-14T10:15"),
      byStaff("2026-12-14T10:20", "requestInfo", HISTORY_TEXT.infoRequested(CLASS_QUESTION)),
      byFamily("2026-12-14T13:05", "answerInfo", HISTORY_TEXT.infoAnswered("Klasa e pestë.")),
    ],
    { infoRequest: CLASS_QUESTION, infoAnswer: "Klasa e pestë." },
  ),
  application(141, "grei-muka", "pikture-7-9", "2026-12-13T20:02", "under_review", [reviewed("2026-12-14T10:30")]),
  application(142, "tomas-polena", "matematike-8-10", "2026-12-14T11:25", "submitted", []),
  application(143, "orges-balla", "pikture-4-6", "2026-12-14T15:10", "submitted", []),
];

// Sessions

const workingDates: IsoDate[] = [];
for (let date = SCHEDULE_FROM; date <= SCHEDULE_TO; date = addDays(date, 1)) {
  if (!DAYS_OFF.includes(date)) workingDates.push(date);
}

/** Mostly present, with a few absences spread evenly. Fixed, so every load shows the same marks. */
function pastMark(childIndex: number, date: IsoDate): AttendanceMark {
  const seed = childIndex * 5 + Number(date.slice(8));
  if (seed % 13 === 0) return "absent";
  if (seed % 17 === 0) return "excused";
  return "present";
}

const sessionId = (groupId: string, date: IsoDate) => `${groupId}-${date}`;

/** What differs from the generated session, by session id. */
const sessionDetails: Record<string, Partial<Session>> = {
  // Today, instructor Arben Kola: cancelled, submitted with a correction, running now, later.
  [sessionId("pikture-10-12", DEMO_TODAY)]: {
    cancelledReason: "Punime elektrike në sallë deri në orën 14:15.",
  },
  [sessionId("pikture-4-6", DEMO_TODAY)]: {
    submittedAt: "2026-12-14T15:34",
    marks: {
      "era-gjoni": "present",
      "aron-basha": "excused",
      "luna-muka": "present",
      "bora-koci": "present",
      "siena-vila": "present",
      "roel-nasto": "absent",
      "alea-dhima": "present",
    },
    notices: { "aron-basha": "Ka temperaturë." },
    noticedAt: { "aron-basha": { at: "2026-12-14T12:20" } },
    corrections: [
      {
        childId: "siena-vila",
        from: "absent",
        to: "present",
        reason: "Erdhi me vonesë dhe ishte në sallë.",
        at: "2026-12-14T15:52",
      },
    ],
  },
  [sessionId("pikture-7-9", DEMO_TODAY)]: {
    marks: {
      "noel-gjoni": "present",
      "klea-prifti": "present",
      "ergi-leka": "present",
      "amelia-shehu": "present",
      "dea-marku": "absent",
    },
    notices: { "rei-dervishi": "Ka vizitë te dentisti." },
    noticedAt: { "rei-dervishi": { at: "2026-12-14T13:45" } },
  },
  [sessionId("pikture-13-15", DEMO_TODAY)]: {
    notices: { "livia-nako": "Ka provim në shkollë." },
    noticedAt: { "livia-nako": { at: "2026-12-14T15:05" } },
  },
  // Past attendance of the demo parent's son.
  [sessionId("futboll-5-7", "2026-12-09")]: {
    marks: {
      "aron-basha": "present",
      "rei-dervishi": "present",
      "kevin-topalli": "absent",
      "grei-muka": "present",
      "dori-mane": "present",
      "leon-sota": "present",
      "orges-balla": "present",
      "dion-hoxha": "excused",
    },
    notices: { "dion-hoxha": "Është me grip." },
    noticedAt: { "dion-hoxha": { at: "2026-12-08T19:30" } },
  },
};

const sessions: Session[] = workingDates.flatMap((date) =>
  groupPlans
    .filter((plan) => plan.weekdays.includes(weekdayIndex(date)))
    .map((plan): Session => {
      const id = sessionId(plan.id, date);
      const isPast = date < DEMO_TODAY;
      return {
        id,
        groupId: plan.id,
        date,
        start: plan.start,
        end: plan.end,
        placeId: plan.placeId,
        marks: isPast
          ? Object.fromEntries(groupLists[plan.id].map((childId, index) => [childId, pastMark(index, date)]))
          : {},
        notices: {},
        noticedAt: {},
        corrections: [],
        ...(isPast ? { submittedAt: `${date}T${plan.end}` } : {}),
        ...sessionDetails[id],
      };
    }),
);

// Calendar

type WeeklySlot = {
  weekdays: number[];
  placeId: string;
  start: ClockTime;
  end: ClockTime;
  kind: "school";
  title: string;
};

const weeklySlots: WeeklySlot[] = [
  {
    weekdays: [0, 1, 2, 3, 4],
    placeId: "palestra-1",
    start: "08:00",
    end: "09:30",
    kind: "school",
    title: "Edukim fizik, klasa VI",
  },
  {
    weekdays: [0, 1, 2, 3, 4],
    placeId: "palestra-1",
    start: "09:45",
    end: "11:15",
    kind: "school",
    title: "Edukim fizik, klasa VII",
  },
  {
    weekdays: [0, 2, 4],
    placeId: "palestra-1",
    start: "11:30",
    end: "13:00",
    kind: "school",
    title: "Edukim fizik, klasa IX",
  },
  {
    weekdays: [0, 1, 2, 3, 4],
    placeId: "palestra-2",
    start: "08:00",
    end: "09:30",
    kind: "school",
    title: "Edukim fizik, klasa IV",
  },
  {
    weekdays: [1, 3],
    placeId: "palestra-2",
    start: "10:00",
    end: "11:30",
    kind: "school",
    title: "Edukim fizik, klasa V",
  },
  {
    weekdays: [0, 2],
    placeId: "sporti-i-vogel",
    start: "09:00",
    end: "10:30",
    kind: "school",
    title: "Edukim fizik, klasa III",
  },
];

const recurringEntries: CalendarEntry[] = workingDates.flatMap((date) =>
  weeklySlots
    .filter((slot) => slot.weekdays.includes(weekdayIndex(date)))
    .map(({ weekdays: _, ...slot }): CalendarEntry => ({ ...slot, id: `${slot.placeId}-${date}-${slot.start}`, date })),
);

/** One entry per course session. A cancelled session does not keep the place. */
const courseEntries: CalendarEntry[] = sessions
  .filter((session) => !session.cancelledReason)
  .flatMap(({ id, groupId, date, start, end, placeId }): CalendarEntry[] => {
    const group = groups.find((item) => item.id === groupId);
    const course = courses.find((item) => item.id === group?.courseId);
    if (!group || !course) return [];
    const title = `${course.name} ${group.name}`;
    return [{ id: `kurs-${id}`, placeId, date, start, end, kind: "course", courseId: course.id, title }];
  });

const singleEntries: CalendarEntry[] = [
  {
    id: "mirembajtje-1",
    placeId: "salla-pikture",
    date: "2026-12-14",
    start: "12:00",
    end: "14:15",
    kind: "maintenance",
    title: "Punime elektrike",
  },
  {
    id: "mirembajtje-2",
    placeId: "fusha-2",
    date: "2026-12-16",
    start: "08:00",
    end: "12:00",
    kind: "maintenance",
    title: "Riparimi i ndriçimit",
  },
  {
    id: "aktivitet-1",
    placeId: "fusha-qytezes",
    date: "2026-12-19",
    start: "10:00",
    end: "12:30",
    kind: "event",
    title: "Festa e fundvitit për fëmijët",
  },
  {
    id: "aktivitet-2",
    placeId: "sporti-i-vogel",
    date: "2026-12-20",
    start: "16:00",
    end: "18:30",
    kind: "event",
    title: "Turne miqësor futbolli",
  },
];

type BookingRow = [
  placeId: string,
  date: IsoDate,
  start: ClockTime,
  end: ClockTime,
  status: BookingStatus,
  contactName: string,
  /** When the citizen sent the document of the payment. Like the next one, left out where it is of no interest any more. */
  documentSentAt?: IsoDateTime,
  /** When Finance verified the payment. */
  paymentVerifiedAt?: IsoDateTime,
];

const bookingRows: BookingRow[] = [
  ["fusha-2", "2026-12-14", "18:00", "19:00", "confirmed", "Altin Gega", "2026-12-10T17:30", "2026-12-11T09:40"],
  [
    "fusha-2",
    "2026-12-14",
    "19:00",
    "20:00",
    "awaiting_reception",
    "Florian Duka",
    "2026-12-14T09:20",
    "2026-12-14T12:15",
  ],
  ["sporti-i-vogel", "2026-12-14", "16:00", "17:00", "confirmed", "Marsela Ziu"],
  ["palestra-1", "2026-12-14", "18:30", "20:00", "confirmed", "Saimir Lleshi"],
  ["fusha-qytezes", "2026-12-14", "20:00", "21:00", "payment_verification", "Endrit Kaso", "2026-12-14T14:20"],
  ["fusha-qytezes", "2026-12-15", "18:00", "19:00", "awaiting_payment", "Bledar Cuka"],
  [
    "sporti-i-vogel",
    "2026-12-15",
    "19:00",
    "20:00",
    "awaiting_reception",
    "Jonida Pano",
    "2026-12-14T11:05",
    "2026-12-14T15:25",
  ],
  ["palestra-2", "2026-12-15", "18:00", "19:30", "confirmed", "Ermal Sinani", "2026-12-09T16:45", "2026-12-10T13:20"],
  ["palestra-1", "2026-12-16", "18:00", "19:00", "payment_verification", "Silvana Dodi", "2026-12-14T10:35"],
  ["fusha-2", "2026-12-16", "19:00", "20:00", "confirmed", "Altin Gega"],
  ["sporti-i-vogel", "2026-12-17", "18:00", "19:00", "awaiting_payment", "Oltion Reka"],
  ["fusha-qytezes", "2026-12-17", "19:00", "20:30", "confirmed", "Taulant Biba"],
  [
    "fusha-2",
    "2026-12-18",
    "18:00",
    "19:30",
    "awaiting_reception",
    "Ardit Mulla",
    "2026-12-10T19:10",
    "2026-12-11T10:50",
  ],
  ["palestra-1", "2026-12-18", "19:00", "20:00", "confirmed", "Saimir Lleshi"],
  ["fusha-qytezes", "2026-12-18", "20:00", "21:00", "confirmed", "Florian Duka"],
  ["sporti-i-vogel", "2026-12-19", "11:00", "12:00", "confirmed", "Marsela Ziu"],
  ["palestra-2", "2026-12-19", "16:00", "17:00", "confirmed", "Ermal Sinani"],
  ["fusha-qytezes", "2026-12-19", "17:00", "18:00", "payment_verification", "Bledar Cuka", "2026-12-14T15:50"],
  ["fusha-2", "2026-12-20", "10:00", "11:00", "confirmed", "Taulant Biba"],
  ["fusha-qytezes", "2026-12-20", "18:00", "19:00", "confirmed", "Endrit Kaso"],
  ["fusha-qytezes", "2026-12-21", "18:00", "19:00", "confirmed", "Ardit Mulla"],
];

const contactNames = [...new Set(bookingRows.map((row) => row[5]))];
const priceOf = (placeId: string, start: ClockTime, end: ClockTime) => {
  const place = places.find((item) => item.id === placeId);
  return place ? bookingPrice(place, start, end) : 0;
};

const bookingEntries: CalendarEntry[] = bookingRows.map(
  ([placeId, date, start, end, status, contactName, documentSentAt, paymentVerifiedAt], index): CalendarEntry => ({
    id: `rezervim-${index + 1}`,
    placeId,
    date,
    start,
    end,
    kind: "booking",
    title: contactName,
    booking: {
      status,
      contactName,
      phone: phone(60 + contactNames.indexOf(contactName)),
      price: priceOf(placeId, start, end),
      code: bookingCode(index + 1),
      ...(documentSentAt ? { documentSent: { at: documentSentAt } } : {}),
      ...(paymentVerifiedAt ? { paymentVerified: { at: paymentVerifiedAt } } : {}),
    },
  }),
);

/** 7 → "R-2026-0307" */
export function bookingCode(sequence: number): string {
  return `R-2026-${String(300 + sequence).padStart(4, "0")}`;
}

// The bank statement, only the lines of what Finance still has to look at. The payment of Bledar Cuka is not on it yet.

const statement: StatementLine[] = [
  statementLine("P-2026-0134", 2000, "Kastriot Mema", "2026-12-11"),
  // Two digits changed places: it is meant for P-2026-0135.
  statementLine("P-2026-0153", 2000, "Migena Dhima", "2026-12-14"),
  statementLine("R-2026-0305", 2000, "Endrit Kaso", "2026-12-14"),
  // 1 500 is owed.
  statementLine("R-2026-0309", 1000, "Silvana Dodi", "2026-12-14"),
];

export function statementLine(reference: string, amount: number, payer: string, date: IsoDate): StatementLine {
  return { id: `ekstrakt-${reference}`, reference, amount, payer, date };
}

// Contracts of QSK with clubs and institutions. Texts after the drawings in docs/designs/kontratat.

const contractEvent =
  (by: string) =>
  (at: IsoDateTime, action: ContractHistoryAction, text: string): ContractHistoryEvent => ({ at, action, by, text });
const byQskStaff = contractEvent(CONTRACT_ACTORS.staff);
const byAuthorised = contractEvent(CONTRACT_ACTORS.authorised);

const contractPrepared = (at: IsoDateTime) => byQskStaff(at, "prepared", "Përgatitur nga stafi i QSK-së.");
const contractApproved = (at: IsoDateTime, dates: number) =>
  byQskStaff(at, "approved", `Miratuar. ${dates} data, pa konflikte.`);
const contractActivated = (at: IsoDateTime, reference: string) =>
  byAuthorised(at, "activated", `Aktivizuar nga përgjegjësi i autorizuar, akt nr. prot. ${reference}.`);

const MONTHLY_PLAN = "Çdo muaj, për datat e muajit";
const SPORTS_CLUB = "klub sportiv";

const contracts: Contract[] = [
  {
    id: "K-2026-004",
    number: "K-2026-004",
    party: { name: "Klubi i volejbollit", kind: SPORTS_CLUB },
    representative: { name: "Arjan Shehu", phone: phone(84) },
    placeId: "palestra-1",
    weekdays: [1],
    start: "17:00",
    end: "18:00",
    from: "2026-09-01",
    to: "2026-12-31",
    tariffPerDate: 1500,
    paymentPlan: MONTHLY_PLAN,
    status: "active",
    act: { reference: "1184", date: "2026-08-28" },
    documents: [
      { name: "Kërkesa e klubit", date: "2026-08-12" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-08-20" },
      { name: "Kontrata e nënshkruar", date: "2026-08-28", kind: "signed" },
    ],
    exceptions: [{ date: "2026-12-29", reason: "Me kërkesë të klubit", at: "2026-12-02T10:15" }],
    moves: [],
    paidMonths: { "2026-09": "paid", "2026-10": "paid", "2026-11": "paid", "2026-12": "awaiting" },
    history: [
      contractPrepared("2026-08-12T09:30"),
      contractApproved("2026-08-25T11:00", 18),
      contractActivated("2026-08-28T12:10", "1184"),
      byQskStaff(
        "2026-12-02T10:15",
        "exception",
        "Përjashtim: 29 dhjetor lihet jashtë kontratës. Arsyeja: me kërkesë të klubit.",
      ),
    ],
  },
  {
    id: "K-2026-007",
    number: "K-2026-007",
    party: { name: "Klubi i basketbollit", kind: SPORTS_CLUB },
    representative: { name: "Erion Marku", phone: phone(85) },
    placeId: "palestra-2",
    weekdays: [0, 3],
    start: "19:00",
    end: "20:30",
    from: "2026-09-03",
    to: "2027-06-28",
    tariffPerDate: 2250,
    paymentPlan: MONTHLY_PLAN,
    status: "active",
    act: { reference: "1176", date: "2026-08-27" },
    documents: [
      { name: "Kërkesa e klubit", date: "2026-08-05" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-08-05" },
      { name: "Kontrata e nënshkruar", date: "2026-08-27", kind: "signed" },
    ],
    exceptions: [],
    moves: [],
    paidMonths: { "2026-09": "paid", "2026-10": "paid", "2026-11": "paid", "2026-12": "payment_verification" },
    history: [
      contractPrepared("2026-08-10T10:05"),
      contractApproved("2026-08-21T12:30", 86),
      contractActivated("2026-08-27T11:40", "1176"),
    ],
  },
  {
    id: "K-2026-009",
    number: "K-2026-009",
    party: { name: "Klubi i futsallit", kind: SPORTS_CLUB },
    representative: { name: "Besnik Hoxha", phone: phone(86) },
    placeId: "sporti-i-vogel",
    weekdays: [2],
    start: "20:00",
    end: "21:30",
    from: "2026-10-07",
    to: "2027-05-26",
    tariffPerDate: 1800,
    paymentPlan: MONTHLY_PLAN,
    status: "active",
    act: { reference: "1307", date: "2026-10-01" },
    documents: [
      { name: "Kërkesa e klubit", date: "2026-09-14" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-09-14" },
      { name: "Kontrata e nënshkruar", date: "2026-10-01", kind: "signed" },
      { name: "Aneksi për orën", date: "2026-11-02", kind: "signed" },
    ],
    exceptions: [],
    moves: [],
    paidMonths: { "2026-10": "paid", "2026-11": "paid", "2026-12": "awaiting" },
    history: [
      contractPrepared("2026-09-16T09:50"),
      contractApproved("2026-09-25T13:15", 34),
      contractActivated("2026-10-01T10:30", "1307"),
      byAuthorised("2026-11-02T11:20", "annex", "Aneks për orën: nga 4 nëntori, 20:00–21:30."),
    ],
  },
  {
    id: "K-2026-010",
    number: "K-2026-010",
    party: { name: "Shkolla e futbollit", kind: "shkollë sportive" },
    representative: { name: "Klodian Rama", phone: phone(87) },
    placeId: "fusha-2",
    weekdays: [5],
    start: "10:00",
    end: "12:00",
    from: "2026-09-05",
    to: "2027-06-26",
    tariffPerDate: 3600,
    paymentPlan: MONTHLY_PLAN,
    status: "active",
    act: { reference: "1192", date: "2026-08-31" },
    documents: [
      { name: "Kërkesa e shkollës", date: "2026-08-07" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-08-07" },
      { name: "Kontrata e nënshkruar", date: "2026-08-31", kind: "signed" },
    ],
    exceptions: [],
    moves: [],
    paidMonths: { "2026-09": "paid", "2026-10": "paid", "2026-11": "paid", "2026-12": "awaiting" },
    history: [
      contractPrepared("2026-08-11T11:15"),
      contractApproved("2026-08-26T10:40", 43),
      contractActivated("2026-08-31T12:00", "1192"),
    ],
  },
  {
    id: "K-2026-013",
    number: "K-2026-013",
    party: { name: "Klubi i hendbollit të vajzave", kind: SPORTS_CLUB },
    representative: { name: "Gentian Bello", phone: phone(83) },
    placeId: "palestra-1",
    weekdays: [3],
    start: "18:00",
    end: "19:30",
    from: "2027-01-07",
    to: "2027-06-24",
    tariffPerDate: 2250,
    paymentPlan: MONTHLY_PLAN,
    status: "approved",
    documents: [
      { name: "Kërkesa e klubit", date: "2026-11-19" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-11-19" },
      { name: "Projektkontrata", date: "2026-11-26", kind: "draft" },
    ],
    exceptions: [],
    moves: [],
    paidMonths: {},
    history: [
      contractPrepared("2026-11-26T09:40"),
      byQskStaff("2026-12-07T10:05", "sent_to_check", "Datat u gjeneruan: 25 nga modeli javor, pa konflikte."),
      contractApproved("2026-12-11T12:20", 25),
    ],
  },
  {
    id: "K-2026-016",
    number: "K-2026-016",
    party: { name: "Klubi i veteranëve të futbollit", kind: SPORTS_CLUB },
    representative: { name: "Ilir Tona", phone: phone(81) },
    placeId: "fusha-2",
    weekdays: [2, 6],
    start: "10:00",
    end: "11:30",
    from: "2026-12-16",
    to: "2027-06-30",
    tariffPerDate: 2700,
    paymentPlan: MONTHLY_PLAN,
    status: "check",
    documents: [
      { name: "Kërkesa e klubit", date: "2026-12-03" },
      { name: "Autorizimi i përfaqësuesit", date: "2026-12-03" },
      { name: "Projektkontrata", date: "2026-12-10", kind: "draft" },
    ],
    exceptions: [],
    moves: [],
    paidMonths: {},
    history: [
      contractPrepared("2026-12-10T11:30"),
      {
        ...byQskStaff(
          "2026-12-14T09:12",
          "sent_to_check",
          "Datat u gjeneruan: 57 nga modeli javor, 3 festa zyrtare lënë jashtë, 2 me konflikt.",
        ),
        conflicts: 2,
      },
    ],
  },
  {
    id: "K-2026-017",
    number: "K-2026-017",
    party: { name: "Shkolla e vallëzimit “Ritmi”", kind: "shkollë private" },
    representative: { name: "Dorina Leka", phone: phone(82) },
    placeId: "palestra-2",
    weekdays: [1, 4],
    start: "17:00",
    end: "18:30",
    from: "2027-01-12",
    to: "2027-06-25",
    tariffPerDate: 2250,
    paymentPlan: MONTHLY_PLAN,
    status: "preparation",
    missingDocument: "Autorizimi i përfaqësueses",
    documents: [{ name: "Kërkesa e shkollës", date: "2026-12-04" }],
    exceptions: [],
    moves: [],
    paidMonths: {},
    history: [
      contractPrepared("2026-12-08T14:20"),
      byQskStaff("2026-12-09T09:35", "document_requested", "U kërkua autorizimi i përfaqësueses."),
    ],
  },
];

/** The dates of the active contracts, over their whole periods. */
const contractEntries: CalendarEntry[] = allContractEntries(contracts, DEMO_HOLIDAYS);

export const sampleData: QytezaData = {
  courses,
  groups,
  places,
  guardians,
  children,
  enrollments,
  applications,
  sessions,
  calendar: [...courseEntries, ...recurringEntries, ...contractEntries, ...singleEntries, ...bookingEntries],
  cancelledBookings: [],
  statement,
  paymentCases: [],
  contracts,
  holidays: [...DEMO_HOLIDAYS],
};
