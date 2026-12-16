"use client";

import { useState } from "react";

import { BellDot } from "lucide-react";

import { celebrate } from "@/components/qyteza/celebrate";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

import { ActionCard, actionCardId } from "./action-card";
import { familyActions } from "./family";
import { InfoRequest } from "./info-request";
import { Offer } from "./offer";
import { PaymentRequest } from "./payment-request";
import { Section } from "./section";

type ActionSectionProps = { childId: string; onDone: () => void };

export function ActionSection({ childId, onDone }: ActionSectionProps) {
  const state = useQyteza();
  const [acceptedId, setAcceptedId] = useState<string>();
  const applications = familyActions(state, childId);
  if (applications.length === 0) return null;

  // The payment of the offer just accepted stays under the finger that accepted it.
  const accepted = applications.find((application) => application.id === acceptedId);
  const ordered = accepted ? [accepted, ...applications.filter((item) => item !== accepted)] : applications;

  function acceptedOffer(applicationId: string) {
    setAcceptedId(applicationId);
    celebrate(actionCardId(applicationId));
    onDone();
    // The head of the card may have left the screen with the scroll down to the button.
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    requestAnimationFrame(() =>
      document.getElementById(actionCardId(applicationId))?.scrollIntoView({ block: "nearest", behavior }),
    );
  }

  return (
    <Section title="Kërkon veprimin tuaj" mark={{ tone: "family", icon: BellDot }}>
      <div className="flex flex-col gap-4">
        {ordered.map((application, index) => (
          <ActionCard
            key={application.id}
            application={application}
            isFirst={index === 0}
            isAccepted={application.id === acceptedId}
          >
            <Decision
              application={application}
              isFirst={index === 0}
              onDone={onDone}
              onAccepted={() => acceptedOffer(application.id)}
            />
          </ActionCard>
        ))}
      </div>
    </Section>
  );
}

/** The first card has the one solid button. The others keep the same button, tinted, until their turn comes. */
function Decision({
  onAccepted,
  ...props
}: {
  application: Application;
  isFirst: boolean;
  onDone: () => void;
  onAccepted: () => void;
}) {
  const { status, payment } = props.application;
  if (status === "offered") return <Offer {...props} onAccepted={onAccepted} />;
  if (status === "needs_info") return <InfoRequest {...props} />;
  return payment ? <PaymentRequest {...props} payment={payment} /> : null;
}
