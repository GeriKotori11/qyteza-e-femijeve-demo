"use client";

import type { ReactNode } from "react";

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

type ConfirmDialogProps = {
  trigger: ReactNode;
  title: string;
  description: string;
  action: string;
  keep: string;
  onConfirm: () => void;
};

export function ConfirmDialog({ trigger, title, description, action, keep, onConfirm }: ConfirmDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className={dialogLook.content}>
        <AlertDialogHeader>
          <AlertDialogTitle className={dialogLook.title}>{title}</AlertDialogTitle>
          <AlertDialogDescription className={dialogLook.description}>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={dialogLook.footer}>
          <AlertDialogCancel className={actionLook.tinted}>{keep}</AlertDialogCancel>
          <AlertDialogAction className={actionLook.refuse} variant="destructive" onClick={onConfirm}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
