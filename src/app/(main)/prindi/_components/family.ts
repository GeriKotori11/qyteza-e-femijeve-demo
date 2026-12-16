import { formatDate } from "@/data/qyteza/format";
import { applicationsOf, getGroup, isActionAllowed, isOpenApplication } from "@/data/qyteza/selectors";
import { type Application, type ApplicationStatus, HISTORY_TEXT, type QytezaData } from "@/data/qyteza/types";

/** What cannot wait comes first. */
const ORDER: ApplicationStatus[] = ["offered", "awaiting_payment", "needs_info"];

const needsFamily = ({ status }: Application): boolean =>
  isActionAllowed("acceptOffer", status) ||
  isActionAllowed("sendPaymentDocument", status) ||
  isActionAllowed("answerInfo", status);

/** The applications that wait for the family, the most urgent one first. */
export const familyActions = (state: QytezaData, childId: string): Application[] =>
  applicationsOf(state, childId)
    .filter(needsFamily)
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

/** The course that says most about the child today: what waits for the family, else where the child goes. */
export function courseOfChild(state: QytezaData, childId: string): string | undefined {
  const groupId =
    familyActions(state, childId).at(0)?.groupId ??
    state.enrollments.find((enrollment) => enrollment.childId === childId)?.groupId ??
    applicationsOf(state, childId).find(isOpenApplication)?.groupId;
  return groupId ? getGroup(state, groupId).courseId : undefined;
}

/** One plain sentence: where the application stands and what happens next. */
export function statusSentence(application: Application): string {
  const lastChange = formatDate(application.history.at(-1)?.at ?? application.submittedAt);

  switch (application.status) {
    case "submitted":
      return "Stafi i Qytezës do ta shqyrtojë aplikimin.";
    case "under_review":
      return "Stafi i Qytezës po e shqyrton aplikimin.";
    case "needs_info":
      return "Stafi i Qytezës pret përgjigjen tuaj.";
    // Says nothing about the position in the queue: the client's document does not say whether families see it.
    case "waiting_list":
      return "Do t’ju njoftojmë kur t’ju ofrohet një vend.";
    case "offered":
      return "Ka një vend të lirë për fëmijën tuaj. Pranojeni ose refuzojeni ofertën.";
    case "awaiting_payment":
      return "Paguani dhe dërgoni dokumentin e pagesës.";
    case "payment_verification":
      return "Financa po e verifikon pagesën.";
    case "paid_awaiting_staff":
      return "Pagesa u verifikua. Mbetet që stafi i Qytezës të konfirmojë regjistrimin.";
    case "registered":
      return `Regjistrimi u konfirmua më ${lastChange}.`;
    case "refused":
      return application.reason === HISTORY_TEXT.offerRefused
        ? `E refuzuat ofertën më ${lastChange}.`
        : `Aplikimi nuk u pranua. Arsyeja: ${application.reason}`;
    case "expired":
      return `Oferta skadoi më ${lastChange} pa përgjigje.`;
    case "cancelled":
      return `E anuluat aplikimin më ${lastChange}.`;
  }
}
