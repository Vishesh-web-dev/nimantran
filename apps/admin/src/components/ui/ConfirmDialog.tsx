import { useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { TextField } from './Input';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = 'Delete',
  destructive = true,
  typeToConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown> | void | null;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  destructive?: boolean;
  /** If set, the user must type this text to enable the button. */
  typeToConfirm?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const ok = !typeToConfirm || typed.trim() === typeToConfirm;
  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
      setTyped('');
    } catch {
      /* the caller shows its own error toast */
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={() => {
        setTyped('');
        onClose();
      }}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={destructive ? 'dangerSolid' : 'primary'} loading={busy} disabled={!ok} onClick={run}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm leading-relaxed text-muted">
        {children}
        {typeToConfirm ? (
          <TextField
            label={`Type “${typeToConfirm}” to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            data-autofocus
          />
        ) : null}
      </div>
    </Dialog>
  );
}
