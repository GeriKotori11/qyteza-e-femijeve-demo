"use client";

import { type FormEvent, useState } from "react";

import { cn } from "cn";
import { FlaskConical, X } from "lucide-react";
import { flushSync } from "react-dom";

import { actionLook } from "@/components/qyteza/action-look";
import { sheetLook } from "@/components/qyteza/sheet-look";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  CONTRACT_INPUT_PROBLEM_TEXT,
  type ContractInput,
  type ContractInputProblem,
  contractInputProblems,
  DEMO_PAYMENT_PLAN,
  nextContractNumber,
  SEASON_TO,
} from "@/data/qyteza/contracts";
import { addMinutes, formatMoney, WEEKDAYS, WEEKDAYS_SHORT } from "@/data/qyteza/format";
import { bookingPrice, DAY_END, DAY_START, getPlace, isValidSlot, sportsPlaces } from "@/data/qyteza/selectors";
import type { QytezaState } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";

import { DateField } from "../../ambientet/_components/date-field";
import { toastDone } from "./contract-toasts";
import { ContractSummary, contractDraft, datesWord } from "./new-contract-summary";

const PARTY_KINDS = ["Klub sportiv", "Shkollë sportive", "Shkollë private", "Institucion"] as const;
/** The first date of the form: the start of the next year of the demo, the season ends on 30 June. */
const DEFAULT_FROM = "2027-01-01";

const STEP = 30;
const halfHours = (from: string, to: string): string[] => {
  const times: string[] = [];
  for (let time = from; time <= to; time = addMinutes(time, STEP)) times.push(time);
  return times;
};
const START_TIMES = halfHours(DAY_START, addMinutes(DAY_END, -STEP));
const END_TIMES = halfHours(addMinutes(DAY_START, STEP), DAY_END);

const ID = "kontrate-re";
const ids = {
  party: `${ID}-pala`,
  partyKind: `${ID}-lloji`,
  representative: `${ID}-perfaqesuesi`,
  phone: `${ID}-telefoni`,
  place: `${ID}-ambienti`,
  weekdays: `${ID}-ditet`,
  firstWeekday: `${ID}-dita-0`,
  start: `${ID}-fillimi`,
  end: `${ID}-mbarimi`,
  from: `${ID}-nga`,
  to: `${ID}-deri`,
} as const;

/** Where the focus goes for each problem, in the order of the form. */
const PROBLEM_FIELD: Record<ContractInputProblem, string> = {
  party: ids.party,
  representative: ids.representative,
  phone: ids.phone,
  place: ids.place,
  weekdays: ids.firstWeekday,
  hours_order: ids.start,
  hours_range: ids.start,
  past: ids.from,
  period: ids.to,
  no_dates: ids.firstWeekday,
};

/** Shown as soon as they exist; the others only after the first press of "Ruaj kontratën" (spec §3.4). */
const LIVE: readonly ContractInputProblem[] = ["hours_order", "hours_range", "past", "period", "no_dates"];

const control =
  "bg-card dark:bg-card dark:hover:bg-card w-full rounded-lg text-base md:text-base data-[size=default]:h-11";
const label = "text-base font-medium";
const option = "min-h-10 text-base pointer-coarse:min-h-11";
const legend = "mb-0 text-[1.0625rem] leading-6 font-semibold";

type NewContractSheetProps = {
  state: QytezaState;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (contract: Contract) => void;
  onCloseAutoFocus: (event: Event) => void;
};

/** "Kontratë e re" (spec §3): the weekly pattern of a party on a sports place, saved in preparation. */
export function NewContractSheet({ state, open, onOpenChange, onSaved, onCloseAutoFocus }: NewContractSheetProps) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className={sheetLook.content} onCloseAutoFocus={onCloseAutoFocus} showCloseButton={false}>
        <header className={cn(sheetLook.header, "bg-tint min-h-0")}>
          <div className="min-w-0 flex-1 pr-12">
            <SheetTitle className={sheetLook.title}>Kontratë e re</SheetTitle>
            <SheetDescription
              className={cn(sheetLook.description, "mt-1.5 [--muted-foreground:var(--on-ground-muted)]")}
            >
              Ruhet në përgatitje. Datat kontrollohen për konflikte kur e dërgoni në kontroll.
            </SheetDescription>
          </div>
          <SheetClose asChild>
            <Button aria-label="Mbyll" className={sheetLook.close} data-play="" size="icon-lg" variant="ghost">
              <X className="icon-nudge size-5" />
            </Button>
          </SheetClose>
        </header>
        <NewContractForm state={state} onSaved={onSaved} />
      </SheetContent>
    </Sheet>
  );
}

function NewContractForm({ state, onSaved }: Pick<NewContractSheetProps, "state" | "onSaved">) {
  const places = sportsPlaces(state);
  const [input, setInput] = useState<ContractInput>(() => ({
    partyName: "",
    partyKind: PARTY_KINDS[0],
    representativeName: "",
    representativePhone: "",
    placeId: places[0]?.id ?? "",
    weekdays: [],
    start: "17:00",
    end: "18:00",
    from: DEFAULT_FROM,
    to: SEASON_TO,
  }));
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const change = (part: Partial<ContractInput>) => setInput((current) => ({ ...current, ...part }));

  const number = nextContractNumber(state.contracts);
  const problems = contractInputProblems(state, input);
  const shown = problems.filter((problem) => wasSubmitted || LIVE.includes(problem));
  const has = (problem: ContractInputProblem) => shown.includes(problem);
  const draft = contractDraft(state, input, number);
  const total = draft ? draft.kept * draft.tariffPerDate : 0;
  const place = getPlace(state, input.placeId);
  const tariff = isValidSlot(input) ? bookingPrice(place, input.start, input.end) : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    flushSync(() => setWasSubmitted(true));
    const [first] = problems;
    if (first) {
      document.getElementById(PROBLEM_FIELD[first])?.focus();
      return;
    }
    const result = state.createContract(input);
    if (!result.ok) {
      document.getElementById(PROBLEM_FIELD[result.problem])?.focus();
      return;
    }
    toastDone(`Kontrata ${result.contract.number} u ruajt në përgatitje.`);
    onSaved(result.contract);
  }

  /** The message under a control, linked to it. */
  const error = (problem: ContractInputProblem, id: string) =>
    has(problem) ? <FieldError id={id}>{CONTRACT_INPUT_PROBLEM_TEXT[problem]}</FieldError> : null;
  const described = (...pairs: [ContractInputProblem, string][]) => {
    const found = pairs.filter(([problem]) => has(problem)).map(([, id]) => id);
    return found.length > 0 ? { "aria-describedby": found.join(" "), "aria-invalid": true } : {};
  };
  const hoursProblem = has("hours_order") ? "hours_order" : has("hours_range") ? "hours_range" : null;
  const periodProblem = has("past") ? "past" : has("period") ? "period" : null;

  return (
    <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={submit}>
      <div className="flex min-h-0 flex-1 flex-col gap-6.5 overflow-y-auto p-5 sm:px-7">
        <p className="flex items-baseline justify-between gap-4">
          <span className="text-muted-foreground">Numri</span>
          <span className="font-semibold tabular-nums">{number}, jepet vetë</span>
        </p>

        <FieldSet className="gap-3.5">
          <FieldLegend className={legend}>Pala</FieldLegend>
          <Field data-invalid={has("party")}>
            <FieldLabel className={label} htmlFor={ids.party}>
              Emri i palës
            </FieldLabel>
            <Input
              {...described(["party", `${ids.party}-gabim`])}
              aria-required="true"
              autoComplete="off"
              className={cn(control, "h-11 px-3")}
              id={ids.party}
              maxLength={80}
              onChange={(event) => change({ partyName: event.target.value })}
              value={input.partyName}
            />
            {error("party", `${ids.party}-gabim`)}
          </Field>
          <Field>
            <FieldLabel className={label} htmlFor={ids.partyKind}>
              Lloji
            </FieldLabel>
            <Select onValueChange={(partyKind) => change({ partyKind })} value={input.partyKind}>
              <SelectTrigger className={control} id={ids.partyKind}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  {PARTY_KINDS.map((kind) => (
                    <SelectItem className={option} key={kind} value={kind}>
                      {kind}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-3">
            <Field data-invalid={has("representative")}>
              <FieldLabel className={label} htmlFor={ids.representative}>
                Përfaqësuesi
              </FieldLabel>
              <Input
                {...described(["representative", `${ids.representative}-gabim`])}
                aria-required="true"
                autoComplete="off"
                className={cn(control, "h-11 px-3")}
                id={ids.representative}
                maxLength={60}
                onChange={(event) => change({ representativeName: event.target.value })}
                value={input.representativeName}
              />
              {error("representative", `${ids.representative}-gabim`)}
            </Field>
            <Field data-invalid={has("phone")}>
              <FieldLabel className={label} htmlFor={ids.phone}>
                Telefoni<span className="text-muted-foreground -ml-0.5 font-normal">(nëse e keni)</span>
              </FieldLabel>
              <Input
                {...described(["phone", `${ids.phone}-gabim`])}
                autoComplete="off"
                className={cn(control, "h-11 px-3")}
                id={ids.phone}
                maxLength={20}
                onChange={(event) => change({ representativePhone: event.target.value })}
                type="tel"
                value={input.representativePhone}
              />
              {error("phone", `${ids.phone}-gabim`)}
            </Field>
          </div>
        </FieldSet>

        <FieldSet className="gap-3.5">
          <FieldLegend className={legend}>Ambienti dhe orari</FieldLegend>
          <Field data-invalid={has("place")}>
            <FieldLabel className={label} htmlFor={ids.place}>
              Ambienti
            </FieldLabel>
            <Select onValueChange={(placeId) => change({ placeId })} value={input.placeId}>
              <SelectTrigger {...described(["place", `${ids.place}-gabim`])} className={control} id={ids.place}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  {places.map((place) => (
                    <SelectItem className={option} key={place.id} value={place.id}>
                      {place.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {error("place", `${ids.place}-gabim`)}
          </Field>

          <Field data-invalid={has("weekdays") || has("no_dates")}>
            <span id={`${ids.weekdays}-titulli`} className={cn(label, "leading-snug")}>
              Ditët e javës
            </span>
            <ToggleGroup
              aria-labelledby={`${ids.weekdays}-titulli`}
              {...(has("weekdays") ? { "aria-describedby": `${ids.weekdays}-gabim` } : {})}
              {...(has("no_dates") ? { "aria-describedby": `${ID}-pa-data` } : {})}
              className="w-full flex-wrap gap-1.5 sm:gap-2"
              onValueChange={(values) => change({ weekdays: values.map(Number).sort((a, b) => a - b) })}
              type="multiple"
              value={input.weekdays.map(String)}
            >
              {WEEKDAYS_SHORT.map((day, index) => (
                <ToggleGroupItem
                  aria-label={WEEKDAYS[index]}
                  className={cn(
                    "border-input bg-card text-foreground h-11 min-w-0 flex-1 rounded-lg! border text-base font-medium sm:w-13 sm:flex-none",
                    "pointer-fine:hover:bg-tint transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100",
                    "data-[state=on]:bg-tint data-[state=on]:text-main-ink data-[state=on]:border-transparent data-[state=on]:font-semibold data-[state=on]:shadow-[inset_0_0_0_1.5px_var(--main-ink)]",
                  )}
                  id={index === 0 ? ids.firstWeekday : undefined}
                  key={day}
                  value={String(index)}
                >
                  {day.toLowerCase()}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {error("weekdays", `${ids.weekdays}-gabim`)}
          </Field>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={hoursProblem !== null}>
                <FieldLabel className={label} htmlFor={ids.start}>
                  Nisja
                </FieldLabel>
                <Select onValueChange={(start) => change({ start })} value={input.start}>
                  <SelectTrigger
                    {...(hoursProblem ? described([hoursProblem, `${ID}-orari-gabim`]) : {})}
                    className={control}
                    id={ids.start}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-64" position="popper">
                    <SelectGroup>
                      {START_TIMES.map((time) => (
                        <SelectItem className={option} key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field data-invalid={hoursProblem !== null}>
                <FieldLabel className={label} htmlFor={ids.end}>
                  Mbarimi
                </FieldLabel>
                <Select onValueChange={(end) => change({ end })} value={input.end}>
                  <SelectTrigger
                    {...(hoursProblem ? described([hoursProblem, `${ID}-orari-gabim`]) : {})}
                    className={control}
                    id={ids.end}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-64" position="popper">
                    <SelectGroup>
                      {END_TIMES.map((time) => (
                        <SelectItem className={option} key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            {hoursProblem ? error(hoursProblem, `${ID}-orari-gabim`) : null}
          </div>

          <div className="flex flex-col gap-2">
            {/* One under the other: the picker writes the date in full, which does not fit in half the sheet. */}
            <div className="grid grid-cols-1 gap-3.5">
              <Field data-invalid={has("past")}>
                <FieldLabel className={label} htmlFor={ids.from}>
                  Nga
                </FieldLabel>
                <DateField
                  id={ids.from}
                  isInvalid={has("past")}
                  label="Nga"
                  onChange={(from) => change({ from })}
                  value={input.from}
                />
              </Field>
              <Field data-invalid={has("period")}>
                <FieldLabel className={label} htmlFor={ids.to}>
                  Deri
                </FieldLabel>
                <DateField
                  id={ids.to}
                  isInvalid={has("period")}
                  label="Deri"
                  onChange={(to) => change({ to })}
                  value={input.to}
                />
              </Field>
            </div>
            {periodProblem ? error(periodProblem, `${ID}-periudha-gabim`) : null}
          </div>

          <ContractSummary draft={draft} problemId={`${ID}-pa-data`} />
        </FieldSet>

        <dl className="flex flex-col">
          <div className="flex items-baseline justify-between gap-4 border-t py-3">
            <dt className="text-muted-foreground">Tarifa</dt>
            <dd className="text-right font-semibold">
              {formatMoney(place.pricePerHour ?? 0)} në orë
              {tariff === null ? null : ` · ${formatMoney(tariff)} për datë`}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t py-3">
            <dt className="text-muted-foreground">Plani i pagesave</dt>
            <dd className="text-right font-semibold">{DEMO_PAYMENT_PLAN}</dd>
          </div>
        </dl>

        <p className="text-muted-foreground flex items-start gap-2.5 leading-5.5">
          <FlaskConical aria-hidden="true" className="mt-0.5 size-4.25 shrink-0" />
          Vetëm në demo: tarifa është ajo e ambientit.
        </p>
      </div>

      {/* The numbers and the buttons stay in view while the form scrolls. */}
      <footer className="flex flex-col gap-4 border-t p-5 sm:px-7">
        <div aria-live="polite" className="flex items-start justify-between gap-4">
          <div>
            <p className="text-base leading-5.5 font-semibold">{datesWord(draft?.kept ?? 0)} në kontratë</p>
            {draft && draft.kept > 0 ? (
              <p className="text-muted-foreground">
                {draft.conflicts.length === 0
                  ? "pa konflikte"
                  : `${draft.conflicts.length} me konflikt, ${draft.conflicts.length === 1 ? "zgjidhet" : "zgjidhen"} në kontroll`}
              </p>
            ) : null}
          </div>
          <div className="text-right">
            <p className="display text-2xl whitespace-nowrap">{formatMoney(total)}</p>
            <p className="text-muted-foreground">me tarifën demo</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button className={cn(actionLook.solid, "max-sm:flex-1")} size="lg" type="submit">
            Ruaj kontratën
          </Button>
          <SheetClose asChild>
            <Button className={actionLook.tinted} size="lg" type="button" variant="outline">
              Mbyll
            </Button>
          </SheetClose>
        </div>
      </footer>
    </form>
  );
}
