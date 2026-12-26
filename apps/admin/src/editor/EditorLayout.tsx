import { useEffect, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowLeft, Check, CircleAlert, Copy, Eye, ExternalLink, Gift, Images, LayoutDashboard, ListOrdered,
  Loader2, Music2, Palette, Rocket, Settings as SettingsIcon, Heart, CalendarHeart, ClipboardCheck, MessageSquareHeart, Users, Languages,
} from 'lucide-react';
import { inviteUrl } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { TAB_SECTION } from '../lib/labels';
import { cn, copyText } from '../lib/utils';
import { PreviewPane } from '../components/PreviewPane';
import { Button } from '../components/ui/Button';
import { Drawer } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import { EditorProvider, useEditor } from './EditorContext';
import { LanguageTab } from './LanguageTab';
import { OverviewTab } from './OverviewTab';
import { TemplateTab } from './TemplateTab';
import { NamesTab } from './NamesTab';
import { EventsTab } from './EventsTab';
import { PhotosTab } from './PhotosTab';
import { DetailsTab } from './DetailsTab';
import { MusicTab } from './MusicTab';
import { SectionsTab } from './SectionsTab';
import { GuestsTab } from './GuestsTab';
import { RsvpsTab } from './RsvpsTab';
import { WishesTab } from './WishesTab';
import { SettingsTab } from './SettingsTab';

interface TabDef { id: string; label: string; icon: typeof Eye; preview: boolean; Comp: () => React.ReactNode }
const TABS: TabDef[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, preview: false, Comp: OverviewTab },
  { id: 'template', label: 'Template & colours', icon: Palette, preview: true, Comp: TemplateTab },
  { id: 'names', label: 'Names & families', icon: Heart, preview: true, Comp: NamesTab },
  { id: 'events', label: 'Events', icon: CalendarHeart, preview: true, Comp: EventsTab },
  { id: 'photos', label: 'Photos & story', icon: Images, preview: true, Comp: PhotosTab },
  { id: 'details', label: 'Details', icon: Gift, preview: true, Comp: DetailsTab },
  { id: 'music', label: 'Music & branding', icon: Music2, preview: true, Comp: MusicTab },
  { id: 'sections', label: 'Sections', icon: ListOrdered, preview: true, Comp: SectionsTab },
  { id: 'language', label: 'Language', icon: Languages, preview: true, Comp: LanguageTab },
  { id: 'guests', label: 'Guests', icon: Users, preview: false, Comp: GuestsTab },
  { id: 'rsvps', label: 'RSVPs', icon: ClipboardCheck, preview: false, Comp: RsvpsTab },
  { id: 'wishes', label: 'Wishes', icon: MessageSquareHeart, preview: false, Comp: WishesTab },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, preview: false, Comp: SettingsTab },
];

function SaveStatus() {
  const { status, saveError, retrySave } = useEditor();
  if (status === 'saving' || status === 'dirty')
    return <span className="flex items-center gap-1.5 text-[13px] text-muted" role="status"><Loader2 className="size-3.5 animate-spin" aria-hidden /> Saving…</span>;
  if (status === 'error')
    return (
      <span className="flex items-center gap-1.5 text-[13px] text-danger" role="alert" title={saveError ?? undefined}>
        <CircleAlert className="size-3.5" aria-hidden /> Not saved –{' '}
        <button className="font-semibold underline" onClick={retrySave}>retry</button>
      </span>
    );
  if (status === 'conflict') return <span className="flex items-center gap-1.5 text-[13px] text-danger"><CircleAlert className="size-3.5" aria-hidden /> Not saved</span>;
  return <span className="flex items-center gap-1.5 text-[13px] text-muted" role="status"><Check className="size-3.5 text-success" aria-hidden /> Saved</span>;
}

function EditorShell({ tab }: { tab: string }) {
  const { meta, status, publish, publishing, setPreviewSection, reload } = useEditor();
  const [drawer, setDrawer] = useState(false);
  const def = TABS.find((t) => t.id === tab) ?? TABS[0]!;

  useEffect(() => setPreviewSection(TAB_SECTION[def.id] ?? null), [def.id, setPreviewSection]);

  const link = inviteUrl(SITE_URL, meta.slug);
  const published = meta.status === 'published';
  const highlight = !published || meta.hasUnpublishedChanges;

  const doPublish = async () => {
    try {
      const m = await publish();
      if (m) toast.success('Published. Your guests now see the latest version.');
      else toast.error('We couldn’t save your latest changes, so nothing was published.');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-surface px-4 py-2.5">
        <Link to="/" className="flex items-center gap-1.5 rounded-control px-2 py-1.5 text-sm font-semibold text-muted hover:bg-ink/6 hover:text-ink" aria-label="Back to all invitations">
          <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline">All invitations</span>
        </Link>
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl leading-tight">{meta.title}</h1>
          <button onClick={() => copyText(link, 'Link copied')} className="group flex max-w-full items-center gap-1.5 text-xs text-muted hover:text-ink" title="Copy link">
            <span className="truncate">{link}</span> <Copy className="size-3 shrink-0 opacity-60 group-hover:opacity-100" aria-hidden />
          </button>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <SaveStatus />
          {def.preview ? (
            <Button size="sm" variant="secondary" className="xl:hidden" icon={<Eye className="size-4" />} onClick={() => setDrawer(true)}>Preview</Button>
          ) : null}
          {published ? (
            <a href={link} target="_blank" rel="noreferrer" className="hidden h-8 items-center gap-1.5 rounded-control px-3 text-[13px] font-semibold text-muted hover:bg-ink/6 hover:text-ink sm:inline-flex">
              <ExternalLink className="size-3.5" aria-hidden /> View live
            </a>
          ) : null}
          <Button size="sm" variant={highlight ? 'accent' : 'secondary'} loading={publishing} icon={<Rocket className="size-4" />} onClick={doPublish} disabled={status === 'conflict'}>
            {!published ? 'Publish' : meta.hasUnpublishedChanges ? 'Publish changes' : 'Published'}
          </Button>
        </div>
      </header>

      {status === 'conflict' ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 bg-danger-soft px-4 py-2.5 text-sm text-danger">
          <CircleAlert className="size-4" aria-hidden />
          <span className="flex-1">This invitation was changed in another tab or by someone else, so your latest edits weren’t saved. Reload to get the latest version (your unsaved edits here will be lost).</span>
          <Button size="sm" variant="dangerSolid" onClick={reload}>Reload</Button>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Invitation sections" className="shrink-0 border-b border-line bg-canvas lg:w-56 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:p-3">
            {TABS.map((t) => (
              <li key={t.id} className="shrink-0">
                <NavLink
                  to={`/invitations/${meta.id}/${t.id}`}
                  className={({ isActive }) => cn(
                    'flex items-center gap-2.5 whitespace-nowrap rounded-control px-3 py-2 text-sm font-semibold transition-colors',
                    isActive ? 'bg-ink text-white' : 'text-muted hover:bg-ink/6 hover:text-ink',
                  )}
                >
                  <t.icon className="size-4" aria-hidden /> {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="scroll-thin min-w-0 flex-1 overflow-y-auto bg-canvas">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={def.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className={cn('mx-auto px-5 py-8 sm:px-8', def.preview ? 'max-w-2xl' : 'max-w-5xl')}
            >
              <def.Comp />
            </motion.div>
          </AnimatePresence>
        </main>
        {def.preview ? (
          <aside className="hidden w-[420px] shrink-0 border-l border-line bg-wash xl:block" aria-label="Live preview">
            <PreviewPane />
          </aside>
        ) : null}
      </div>
      {def.preview ? (
        <Drawer open={drawer} onClose={() => setDrawer(false)} title="Live preview" width="min(480px, 100vw)">
          <div className="h-[calc(100dvh-57px)]"><PreviewPane /></div>
        </Drawer>
      ) : null}
    </div>
  );
}

export function EditorLayout() {
  const { id = '', tab = 'overview' } = useParams();
  const qc = useQueryClient();
  const [epoch, setEpoch] = useState(0);
  const q = useQuery({ queryKey: ['invitation', id, epoch], queryFn: () => api.getInvitation(id), staleTime: Infinity, gcTime: 0 });

  if (q.isLoading) return <div className="grid h-dvh place-items-center text-muted"><Loader2 className="size-6 animate-spin" aria-label="Loading" /></div>;
  if (q.isError || !q.data)
    return (
      <div className="grid h-dvh place-items-center p-6">
        <EmptyState title="We couldn’t open this invitation" action={<Link to="/" className="font-semibold text-accent-deep underline">Back to your invitations</Link>}>
          {errorMessage(q.error)}
        </EmptyState>
      </div>
    );
  return (
    <EditorProvider
      key={`${id}-${epoch}`}
      detail={q.data}
      onReload={() => {
        qc.removeQueries({ queryKey: ['invitation', id] });
        setEpoch((e) => e + 1);
      }}
    >
      <EditorShell tab={tab} />
    </EditorProvider>
  );
}

