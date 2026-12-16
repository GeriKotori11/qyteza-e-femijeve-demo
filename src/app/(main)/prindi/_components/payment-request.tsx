"use client";

import { cn } from "cn";
import { CopyIcon } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney } from "@/data/qyteza/format";
import { useQyteza } from "@/data/qyteza/store";
import type { Application, Payment } from "@/data/qyteza/types";

import { Deadline } from "./action-card";
import { PaymentDocumentDialog } from "./payment-document-dialog";

type PaymentRequestProps = { application: Application; payment: Payment; isFirst: boolean; onDone: () => void };

export function PaymentRequest({ application, payment, isFirst, onDone }: PaymentRequestProps) {
  const state = useQyteza();

  // The clipboard is missing without HTTPS and can be refused by the browser.
  async function copyReference() {
    try {
      await navigator.clipboard.writeText(payment.reference);
      toast.success("Referenca u kopjua.");
    } catch {
      toast.error("Referenca nuk u kopjua. Shkruajeni vetë.");
    }
  }

  function sendDocument() {
    if (!state.sendPaymentDocument(application.id)) {
      toast.error("Aplikimi nuk ndryshoi. Provoni përsëri.");
      return;
    }
    toast.success("Demo: aplikimi kaloi te verifikimi i pagesës. Asnjë dokument nuk u dërgua.");
    onDone();
  }

  return (
    <>
      <p>Paguani në bankë ose me transfertë dhe shënoni referencën.</p>
      <p className="display text-3xl">{formatMoney(payment.amount)}</p>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-muted-foreground text-sm leading-5">Referenca</p>
          <p className="text-lg leading-6 font-semibold wrap-break-word select-all">{payment.reference}</p>
        </div>
        <Button
          variant="outline"
          data-play=""
          className={cn(actionLook.tinted, "px-4")}
          aria-label="Kopjo referencën"
          onClick={() => void copyReference()}
        >
          <CopyIcon data-icon="inline-start" className="icon-nudge" />
          Kopjo
        </Button>
      </div>
      <Deadline label="Afati i pagesës">{formatDate(payment.due)}</Deadline>
      <PaymentDocumentDialog isPrimary={isFirst} onSend={sendDocument} />
    </>
  );
}
