"use client";

import { type MouseEvent, useId, useRef, useState } from "react";

import { actionLook } from "@/components/qyteza/action-look";
import { dialogLook } from "@/components/qyteza/dialog-look";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

import { returnFocus } from "./feedback";

type TextActionDialogProps = {
  trigger: string;
  title: string;
  description: string;
  fieldLabel: string;
  /** Shown when the text is empty. */
  requiredMessage: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  returnFocusTo: string;
  onConfirm: (text: string) => void;
};

/** An action that needs a text. An AlertDialog, so a click outside does not lose what was typed. */
export function TextActionDialog({
  trigger,
  title,
  description,
  fieldLabel,
  requiredMessage,
  confirmLabel,
  cancelLabel,
  destructive = false,
  returnFocusTo,
  onConfirm,
}: TextActionDialogProps) {
  const fieldId = useId();
  const errorId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [isMissing, setIsMissing] = useState(false);

  function handleOpenChange(open: boolean) {
    if (!open) return;
    setText("");
    setIsMissing(false);
  }

  function confirm(event: MouseEvent<HTMLButtonElement>) {
    if (!text.trim()) {
      event.preventDefault();
      setIsMissing(true);
      textareaRef.current?.focus();
      return;
    }
    onConfirm(text);
  }

  return (
    <AlertDialog onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>
        <Button
          ref={triggerRef}
          size="lg"
          variant={destructive ? "ghost" : "outline"}
          className={destructive ? actionLook.quiet : actionLook.tinted}
        >
          {trigger}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        className={dialogLook.content}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          textareaRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => returnFocus(event, triggerRef.current, returnFocusTo)}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className={dialogLook.title}>{title}</AlertDialogTitle>
          <AlertDialogDescription className={dialogLook.description}>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <Field data-invalid={isMissing}>
          <FieldLabel htmlFor={fieldId} className="text-base font-medium">
            {fieldLabel}
          </FieldLabel>
          <Textarea
            ref={textareaRef}
            id={fieldId}
            required
            className="border-input max-h-48 min-h-24 rounded-lg text-base md:text-base"
            aria-invalid={isMissing}
            aria-describedby={isMissing ? errorId : undefined}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setIsMissing(false);
            }}
          />
          {isMissing ? <FieldError id={errorId}>{requiredMessage}</FieldError> : null}
        </Field>
        <AlertDialogFooter className={dialogLook.footer}>
          <AlertDialogCancel size="lg" className={actionLook.tinted}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            variant={destructive ? "destructive" : "default"}
            className={destructive ? actionLook.refuse : actionLook.solid}
            onClick={confirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
