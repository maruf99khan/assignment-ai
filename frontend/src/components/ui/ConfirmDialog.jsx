import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";

/**
 * Wrapper around Modal for destructive confirmations.
 * `<ConfirmDialog trigger={<Trigger />} onConfirm={fn} title description confirmLabel />`
 * or controlled via `open`/`onClose`.
 */
export default function ConfirmDialog({
  open: controlledOpen,
  onClose: controlledClose,
  trigger,
  onConfirm,
  title = "Are you sure?",
  description,
  confirmLabel = "Delete",
  busy = false,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const close = controlledClose ?? (() => setInternalOpen(false));

  const handleConfirm = async () => {
    await onConfirm();
    close();
  };

  return (
    <>
      {trigger &&
        (() => {
          const el = trigger({ open: () => setInternalOpen(true) });
          return el;
        })()}
      <Modal
        open={open}
        onClose={close}
        title={title}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={close} disabled={busy}>
              Keep it
            </Button>
            <Button variant="danger" onClick={handleConfirm} loading={busy}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-soft">{description}</p>
      </Modal>
    </>
  );
}
