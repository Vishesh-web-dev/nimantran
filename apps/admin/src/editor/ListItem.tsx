import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-react';
import { IconButton } from '../components/ui/Button';

/** One row of a repeatable list: a light bordered block with move / duplicate / delete controls. */
export function ListItem({
  title,
  index,
  count,
  onMove,
  onDuplicate,
  onRemove,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onDuplicate?: () => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-panel border border-line bg-surface">
      <div className="flex items-center gap-1 border-b border-line px-4 py-2">
        <h3 className="mr-auto truncate text-sm font-semibold">{title}</h3>
        <IconButton label="Move up" disabled={index === 0} onClick={() => onMove(index - 1)}><ArrowUp className="size-4" /></IconButton>
        <IconButton label="Move down" disabled={index === count - 1} onClick={() => onMove(index + 1)}><ArrowDown className="size-4" /></IconButton>
        {onDuplicate ? <IconButton label="Duplicate" onClick={onDuplicate}><Copy className="size-4" /></IconButton> : null}
        <IconButton label="Delete" onClick={onRemove} className="hover:bg-danger-soft hover:text-danger"><Trash2 className="size-4" /></IconButton>
      </div>
      <div className="space-y-4 p-4">{children}</div>
    </div>
  );
}
