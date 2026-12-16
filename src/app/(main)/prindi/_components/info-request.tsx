"use client";

import { type FormEvent, useState } from "react";

import { cn } from "cn";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

import { RequiredTextField } from "./required-text-field";

type InfoRequestProps = { application: Application; isFirst: boolean; onDone: () => void };

export function InfoRequest({ application, isFirst, onDone }: InfoRequestProps) {
  const state = useQyteza();
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);

  function send(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (!answer.trim()) return;
    if (!state.answerInfo(application.id, answer)) {
      toast.error("Përgjigjja nuk u dërgua. Provoni përsëri.");
      return;
    }
    toast.success("Përgjigjja u dërgua.");
    onDone();
  }

  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-4">
      <div>
        <p className="text-muted-foreground">Stafi i Qytezës ju kërkon:</p>
        <p className="font-semibold wrap-break-word">{application.infoRequest}</p>
      </div>
      <RequiredTextField
        label="Përgjigjja juaj"
        error={checked && !answer.trim() ? "Shkruani përgjigjen." : undefined}
        value={answer}
        onChange={setAnswer}
      />
      <Button
        className={cn(isFirst ? actionLook.solid : actionLook.tinted, "h-12.5 sm:self-start sm:px-8")}
        type="submit"
      >
        Dërgo përgjigjen
      </Button>
    </form>
  );
}
