"use client";
import { cn, Modal } from "@heroui/react";
import { ReactNode } from "react";
import { ComponentBaseProps } from "@/lib/types";

type StatInfoModalProps = ComponentBaseProps & {
  id: string;
  title: string;
  trigger: ReactNode; // the stat itself: pressing it opens the dialog
  children: ReactNode; // dialog body
};

/* a stat that opens a dialog explaining its number */
export default function StatInfoModal({
  id,
  title,
  trigger,
  children,
  className,
}: StatInfoModalProps) {
  return (
    <Modal>
      <Modal.Trigger
        id={id}
        aria-label={`About ${title}`}
        className={cn("cursor-pointer text-left", className)}
      >
        {trigger}
      </Modal.Trigger>
      <Modal.Backdrop>
        <Modal.Container scroll="inside">
          <Modal.Dialog
            id="stat-info-dialog"
            className={cn("glass", "glass-white", "flex flex-col gap-3")}
          >
            {/* title and close share one row, so they line up (like the portfolio dialog head) */}
            <Modal.Header
              id="stat-info-dialog-head"
              className="flex-row items-center justify-between"
            >
              <Modal.Heading id="stat-info-dialog-title">{title}</Modal.Heading>
              <Modal.CloseTrigger className="static bg-transparent text-secondary hover:text-primary" />
            </Modal.Header>
            <Modal.Body id="stat-info-dialog-body">{children}</Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
