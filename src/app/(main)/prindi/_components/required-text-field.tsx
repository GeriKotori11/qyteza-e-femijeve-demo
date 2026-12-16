"use client";

import { useId } from "react";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

type RequiredTextFieldProps = {
  label: string;
  hint?: string;
  /** Shown after a submit with an empty text. */
  error?: string;
  value: string;
  onChange: (value: string) => void;
};

export function RequiredTextField({ label, hint, error, value, onChange }: RequiredTextFieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Field data-invalid={error !== undefined}>
      <FieldLabel htmlFor={id} className="text-base font-medium">
        {label}
      </FieldLabel>
      <Textarea
        id={id}
        className="bg-card dark:bg-background border-input max-h-40 min-h-24 rounded-lg text-base md:text-base"
        aria-required="true"
        aria-invalid={error !== undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
