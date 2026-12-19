import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import type { SectionKey } from '@nimantran/shared';
import { SECTION_LABELS } from '../lib/labels';
import { moveItem } from '../lib/utils';
import { useEditor } from './EditorContext';
import { IconButton } from '../components/ui/Button';
import { PageHeader } from '../components/ui/Section';

export function SectionsTab() {
  const { draft, update } = useEditor();
  const { order, hidden } = draft.sections;
  const toggle = (k: SectionKey) =>
    update('sections.hidden', hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k]);
  return (
    <>
      <PageHeader title="Sections" description="Choose which parts of the invitation guests see, and the order they scroll through." />
      <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
        {order.map((k, i) => {
          const off = hidden.includes(k);
          return (
            <li key={k} className="flex items-center gap-3 px-4 py-3">
              <div className={off ? 'min-w-0 flex-1 opacity-50' : 'min-w-0 flex-1'}>
                <p className="text-sm font-semibold">{SECTION_LABELS[k].name}</p>
                <p className="text-[13px] text-muted">{SECTION_LABELS[k].hint}</p>
              </div>
              <IconButton label={off ? `Show ${SECTION_LABELS[k].name}` : `Hide ${SECTION_LABELS[k].name}`} onClick={() => toggle(k)}>
                {off ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </IconButton>
              <IconButton label="Move up" disabled={i === 0} onClick={() => update('sections.order', moveItem(order, i, i - 1))}><ArrowUp className="size-4" /></IconButton>
              <IconButton label="Move down" disabled={i === order.length - 1} onClick={() => update('sections.order', moveItem(order, i, i + 1))}><ArrowDown className="size-4" /></IconButton>
            </li>
          );
        })}
      </ul>
    </>
  );
}
