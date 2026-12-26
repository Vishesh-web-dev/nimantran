import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Copy, Download, FileDown, MessageCircle, MessageSquareText, Pencil, Plus, QrCode, RefreshCw, Search, Trash2, Upload, UserPlus,
} from 'lucide-react';
import { guestInputSchema, inviteUrl, whatsappLink, whatsappMessage, fillTemplate, DEFAULT_WHATSAPP_TEMPLATES, type Guest, type GuestInput, type Lang } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { downloadText, exportGuestsCsv, guestTemplateCsv, parseGuestCsv, type ParsedGuestRow } from '../lib/csv';
import { copyText } from '../lib/utils';
import { useEditor } from './EditorContext';
import { useMessageTemplate, useMessageTemplates } from './useMessageTemplate';
import { LinkCard } from '../components/LinkCard';
import { QrDialog } from '../components/QrDialog';
import { Badge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import { MiniSelect, SelectField, TextArea, TextField } from '../components/ui/Input';
import { PageHeader } from '../components/ui/Section';
import { Checkbox } from '../components/ui/Switch';

type StatusKey = 'yes' | 'no' | 'maybe' | 'opened' | 'sent' | 'none';
function statusOf(g: Guest): { key: StatusKey; label: string; tone: 'success' | 'danger' | 'accent' | 'info' | 'neutral' } {
  if (g.rsvp) {
    if (g.rsvp.attending === 'yes') return { key: 'yes', label: `Coming (${g.rsvp.guestCount})`, tone: 'success' };
    if (g.rsvp.attending === 'no') return { key: 'no', label: 'Not coming', tone: 'danger' };
    return { key: 'maybe', label: 'Maybe', tone: 'accent' };
  }
  if (g.openCount > 0) return { key: 'opened', label: `Opened ×${g.openCount}`, tone: 'info' };
  if (g.sentAt) return { key: 'sent', label: 'Sent', tone: 'neutral' };
  return { key: 'none', label: 'Not sent', tone: 'neutral' };
}

/* ───────── Add / edit ───────── */
function GuestDialog({ open, onClose, guest, invitationId }: { open: boolean; onClose: () => void; guest: Guest | null; invitationId: string }) {
  const { draft } = useEditor();
  const qc = useQueryClient();
  const blank = { name: '', phone: '', side: 'both', group: '', maxGuests: 2, eventIds: null as string[] | null, lang: draft.i18n.defaultLang as Lang };
  const [f, setF] = useState(() => (guest ? { name: guest.name, phone: guest.phone, side: guest.side, group: guest.group, maxGuests: guest.maxGuests, eventIds: guest.eventIds, lang: guest.lang } : blank));
  // Gujarati name: only sent when edited here (empty = translate it again for me).
  const [nameLocal, setNameLocal] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: async () => {
      const parsed = guestInputSchema.safeParse(nameLocal === null ? f : { ...f, nameLocal });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? 'Check the details and try again.');
      return guest ? api.updateGuest(guest.id, parsed.data) : api.createGuest(invitationId, parsed.data);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['guests', invitationId] });
      toast.success(guest ? 'Guest updated' : 'Guest added');
      onClose();
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const all = f.eventIds === null;
  const toggleEv = (id: string) => {
    const cur = f.eventIds ?? [];
    setF({ ...f, eventIds: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
  };
  return (
    <Dialog open={open} onClose={onClose} title={guest ? 'Edit guest' : 'Add a guest'} description="Each guest gets their own link so you can see who opened it and replied."
      footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="accent" loading={save.isPending} onClick={() => { setError(null); save.mutate(); }}>{guest ? 'Save changes' : 'Add guest'}</Button></>}>
      <div className="space-y-4">
        <TextField label="Name on the invitation" placeholder="Sharma Family" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} data-autofocus hint="Exactly how they’ll be greeted, like “Rohan & Priya”." />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Language of their invitation" value={f.lang} onChange={(e) => setF({ ...f, lang: e.target.value as Lang })} hint="Their link opens in this language.">
            <option value="en">English</option><option value="gu">ગુજરાતી (Gujarati)</option>
          </SelectField>
          {f.lang === 'gu' ? (
            <TextField label="Name in Gujarati" lang="gu" placeholder={guest?.nameLocal || 'Written for you when you save'} value={nameLocal ?? guest?.nameLocal ?? ''} onChange={(e) => setNameLocal(e.target.value)}
              hint={nameLocal === '' ? 'Will be written for you from the English name.' : 'Leave as is, or write it your way. Clear it to have it written again.'} />
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="WhatsApp / phone" type="tel" placeholder="98765 43210" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} hint="10-digit Indian numbers get +91 added." />
          <SelectField label="Which side?" value={f.side} onChange={(e) => setF({ ...f, side: e.target.value as typeof f.side })}>
            <option value="both">Both sides</option><option value="groom">Groom’s side</option><option value="bride">Bride’s side</option>
          </SelectField>
          <TextField label="Group" placeholder="Family, college friends…" value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })} hint="Helps you filter and plan." />
          <TextField label="Most people this invite covers" type="number" min={1} max={50} value={f.maxGuests} onChange={(e) => setF({ ...f, maxGuests: Math.min(50, Math.max(1, Math.round(Number(e.target.value) || 1))) })} />
        </div>
        <fieldset className="space-y-2.5">
          <legend className="mb-1 text-[13px] font-semibold">Who’s invited to which events</legend>
          <Checkbox checked={all} onChange={(v) => setF({ ...f, eventIds: v ? null : [] })} label="All public events" hint="Everything shown on the general link. Pick specific events instead to include private ones." />
          {!all ? (
            <div className="ml-6 space-y-2 border-l border-line pl-4">
              {draft.events.length === 0 ? <p className="text-sm text-muted">Add events in the Events tab first.</p> : null}
              {draft.events.map((e) => <Checkbox key={e.id} checked={(f.eventIds ?? []).includes(e.id)} onChange={() => toggleEv(e.id)} label={<>{e.name}{e.visibility === 'private' ? <Badge className="ml-2" tone="accent">Private</Badge> : null}</>} />)}
            </div>
          ) : null}
        </fieldset>
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      </div>
    </Dialog>
  );
}

/* ───────── CSV import ───────── */
function ImportDialog({ open, onClose, invitationId }: { open: boolean; onClose: () => void; invitationId: string }) {
  const { draft } = useEditor();
  const qc = useQueryClient();
  const [rows, setRows] = useState<ParsedGuestRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const valid = (rows ?? []).filter((r) => r.problems.length === 0);
  const imp = useMutation({
    mutationFn: () => api.importGuests(invitationId, valid.map((r) => r.input)),
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ['guests', invitationId] });
      toast.success(`${res.length} guest${res.length === 1 ? '' : 's'} imported`);
      reset();
      onClose();
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const reset = () => { setRows(null); setError(null); setFileName(''); };
  const load = async (file: File) => {
    setError(null);
    setFileName(file.name);
    const res = parseGuestCsv(await file.text(), draft.events);
    if (res.error) { setError(res.error); setRows(null); return; }
    if (res.rows.length === 0) { setError('The file has no guests in it.'); setRows(null); return; }
    if (res.rows.length > 1000) { setError('Import up to 1,000 guests at a time. Split the file and try again.'); setRows(null); return; }
    setRows(res.rows);
  };
  return (
    <Dialog open={open} onClose={() => { reset(); onClose(); }} size="lg" title="Import guests from a spreadsheet" description="Save your sheet as CSV (File → Download → CSV in Google Sheets or Excel)."
      footer={<><Button variant="ghost" icon={<FileDown className="size-4" />} onClick={() => downloadText('guest-template.csv', guestTemplateCsv())}>Download template</Button><span className="mr-auto" />
        <Button variant="ghost" onClick={() => { reset(); onClose(); }}>Cancel</Button>
        <Button variant="accent" disabled={valid.length === 0} loading={imp.isPending} onClick={() => imp.mutate()}>{valid.length ? `Import ${valid.length} guest${valid.length === 1 ? '' : 's'}` : 'Import'}</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-muted">Columns: <code>name</code> (required), <code>phone</code>, <code>side</code> (bride / groom / both), <code>group</code>, <code>maxGuests</code>, <code>events</code> (event names separated by “;”, empty for all public events), <code>language</code> (english or gujarati) and, if you like, <code>gujarati name</code>. Gujarati names left empty are written for you.</p>
        <div className="flex items-center gap-3">
          <Button icon={<Upload className="size-4" />} onClick={() => input.current?.click()}>{fileName ? 'Choose another file' : 'Choose CSV file'}</Button>
          {fileName ? <span className="text-sm text-muted">{fileName}</span> : null}
          <input ref={input} type="file" hidden accept=".csv,text/csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); e.target.value = ''; }} />
        </div>
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        {rows ? (
          <>
            <p className="text-sm"><strong>{valid.length}</strong> ready to import{rows.length - valid.length > 0 ? <>, <strong className="text-danger">{rows.length - valid.length}</strong> with problems (skipped)</> : null}.</p>
            <div className="max-h-80 overflow-auto rounded-control border border-line">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="sticky top-0 bg-wash text-left text-xs text-muted"><tr>{['Row', 'Name', 'Phone', 'Side', 'Group', 'People', 'Events', 'Language', ''].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.line} className={r.problems.length ? 'bg-danger-soft/50' : ''}>
                      <td className="px-3 py-2 text-muted">{r.line}</td><td className="px-3 py-2 font-medium">{r.input.name || '—'}</td><td className="px-3 py-2">{r.input.phone || '—'}</td>
                      <td className="px-3 py-2">{r.input.side}</td><td className="px-3 py-2">{r.input.group || '—'}</td><td className="px-3 py-2">{r.input.maxGuests}</td>
                      <td className="px-3 py-2">{r.input.eventIds ? `${r.input.eventIds.length} chosen` : 'All public'}</td>
                      <td className="px-3 py-2">{r.input.lang === 'gu' ? 'ગુજરાતી' : 'English'}</td>
                      <td className="px-3 py-2 text-xs text-danger">{[...r.problems, ...(r.unknownEvents.length ? [`Unknown event: ${r.unknownEvents.join(', ')}`] : [])].join('. ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </Dialog>
  );
}

/* ───────── Message template ───────── */
function TemplateEditor({ invId, lang, sampleName }: { invId: string; lang: Lang; sampleName: string }) {
  const { draft, meta } = useEditor();
  const [template, save] = useMessageTemplate(invId, lang);
  const [text, setText] = useState(template);
  const preview = whatsappMessage(draft, { guestName: sampleName, link: inviteUrl(SITE_URL, meta.slug, 'AbC123'), template: text, lang });
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-3">
        <TextArea label={lang === 'gu' ? 'Message for Gujarati guests' : 'Message for English guests'} lang={lang} rows={12} value={text} onChange={(e) => setText(e.target.value)} />
        <p className="text-[13px] text-muted">Placeholders: {['{name}', '{couple}', '{date}', '{link}', '{hosts}'].map((p) => <code key={p} className="mr-1.5 rounded bg-wash px-1">{p}</code>)}</p>
        <div className="flex gap-2">
          <Button size="sm" variant="primary" onClick={() => { save(text); toast.success('Message saved'); }}>Save message</Button>
          <Button size="sm" variant="ghost" onClick={() => setText(DEFAULT_WHATSAPP_TEMPLATES[lang])}>Reset to default</Button>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-[13px] font-semibold">Preview for {sampleName}</p>
        <div lang={lang} className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-[#dcf8c6] p-4 text-sm leading-relaxed shadow-sm">{fillTemplate(preview, {})}</div>
      </div>
    </div>
  );
}

function TemplateDialog({ open, onClose, invId, sample }: { open: boolean; onClose: () => void; invId: string; sample: Record<Lang, string> }) {
  const { draft } = useEditor();
  const [lang, setLang] = useState<Lang>(draft.i18n.defaultLang);
  return (
    <Dialog open={open} onClose={onClose} size="lg" title="WhatsApp message" description="The message that opens in WhatsApp when you tap Send. Each guest gets the one in their language. Saved on this device."
      footer={<Button variant="ghost" onClick={onClose}>Done</Button>}>
      <div className="mb-4 flex w-fit rounded-full bg-ink/6 p-0.5" role="group" aria-label="Message language">
        {([['en', 'English'], ['gu', 'ગુજરાતી']] as const).map(([l, label]) => (
          <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${lang === l ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink'}`}>{label}</button>
        ))}
      </div>
      <TemplateEditor key={lang} invId={invId} lang={lang} sampleName={sample[lang]} />
    </Dialog>
  );
}

/** How a guest is greeted in their own language. */
const greetName = (g: Guest) => (g.lang === 'gu' && g.nameLocal) || g.name;
const EVERYONE: Record<Lang, string> = { en: 'everyone', gu: 'સૌ સ્વજનો' };

/* ───────── Tab ───────── */
export function GuestsTab() {
  const { meta, draft } = useEditor();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['guests', meta.id], queryFn: () => api.listGuests(meta.id), staleTime: 0 });
  const templates = useMessageTemplates(meta.id);
  const [search, setSearch] = useState('');
  const [side, setSide] = useState('all');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState<Guest | 'new' | null>(null);
  const [importing, setImporting] = useState(false);
  const [templ, setTempl] = useState(false);
  const [qr, setQr] = useState<Guest | null>(null);
  const [regen, setRegen] = useState<Guest | null>(null);
  const [del, setDel] = useState<Guest | null>(null);

  const guests = q.data ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ['guests', meta.id] });
  const general = inviteUrl(SITE_URL, meta.slug);
  const generalLang = draft.i18n.defaultLang;
  const generalMsg = whatsappMessage(draft, { guestName: EVERYONE[generalLang], link: general, template: templates[generalLang], lang: generalLang });
  const names = new Map(draft.events.map((e) => [e.id, e.name]));

  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    return guests.filter((g) => (side === 'all' || g.side === side) && (status === 'all' || statusOf(g).key === status) && (!s || `${g.name} ${g.phone} ${g.group}`.toLowerCase().includes(s)));
  }, [guests, search, side, status]);

  const markSent = useMutation({ mutationFn: (g: Guest) => api.markSent(g.id, true), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (g: Guest) => api.deleteGuest(g.id), onSuccess: () => { void refresh(); toast.success('Guest removed'); }, onError: (e) => toast.error(errorMessage(e)) });
  const regenerate = useMutation({ mutationFn: (g: Guest) => api.regenerateCode(g.id), onSuccess: () => { void refresh(); toast.success('New link created. The old one no longer works.'); }, onError: (e) => toast.error(errorMessage(e)) });

  const send = (g: Guest) => {
    const link = inviteUrl(SITE_URL, meta.slug, g.code);
    window.open(whatsappLink(g.phone, whatsappMessage(draft, { guestName: greetName(g), link, template: templates[g.lang], lang: g.lang })), '_blank', 'noopener');
    markSent.mutate(g, { onError: (e) => toast.error(errorMessage(e)) });
  };

  const counts = { total: guests.length, sent: guests.filter((g) => g.sentAt).length, replied: guests.filter((g) => g.rsvp).length };

  return (
    <>
      <PageHeader title="Guests" description="Send each guest their own link. You’ll see who opened it and who replied."
        action={<Button variant="accent" icon={<UserPlus className="size-4" />} onClick={() => setEditing('new')}>Add guest</Button>} />
      <LinkCard url={general} message={generalMsg} published={meta.status === 'published'} />

      <div className="mb-4 mt-10 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input aria-label="Search guests" placeholder="Search name, phone or group" value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 w-full rounded-control border border-line bg-surface pl-9 pr-3 text-[13px] focus:border-accent-deep focus:outline-none focus:ring-2 focus:ring-accent/30" />
        </div>
        <MiniSelect aria-label="Filter by side" value={side} onChange={(e) => setSide(e.target.value)}><option value="all">Both sides</option><option value="groom">Groom’s side</option><option value="bride">Bride’s side</option></MiniSelect>
        <MiniSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Any status</option><option value="none">Not sent</option><option value="sent">Sent</option><option value="opened">Opened</option><option value="yes">Coming</option><option value="no">Not coming</option><option value="maybe">Maybe</option>
        </MiniSelect>
        <span className="mr-auto" />
        <Button size="sm" icon={<MessageSquareText className="size-4" />} onClick={() => setTempl(true)}>Message</Button>
        <Button size="sm" icon={<Upload className="size-4" />} onClick={() => setImporting(true)}>Import CSV</Button>
        <Button size="sm" icon={<Download className="size-4" />} disabled={guests.length === 0} onClick={() => downloadText(`guests-${meta.slug}.csv`, exportGuestsCsv(guests, draft.events, SITE_URL, meta.slug))}>Export</Button>
      </div>
      {guests.length > 0 ? <p className="mb-3 text-sm text-muted">{counts.total} guests · {counts.sent} sent · {counts.replied} replied</p> : null}

      {q.isLoading ? <div className="h-48 animate-pulse rounded-panel bg-line/60" /> : q.isError ? (
        <EmptyState title="Couldn’t load guests" action={<Button onClick={() => void q.refetch()}>Try again</Button>}>{errorMessage(q.error)}</EmptyState>
      ) : guests.length === 0 ? (
        <EmptyState icon={<Plus className="size-5" />} title="Add your first guest" action={<div className="flex gap-2"><Button variant="accent" onClick={() => setEditing('new')}>Add guest</Button><Button onClick={() => setImporting(true)}>Import a spreadsheet</Button></div>}>
          Personal links greet guests by name and let you choose which events each person sees. Or just share the general link above.
        </EmptyState>
      ) : rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">No guests match those filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-line bg-surface">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-line bg-wash text-left text-xs text-muted">
              <th className="px-3 py-2.5 font-semibold">Guest</th><th className="hidden px-3 py-2.5 font-semibold md:table-cell">Side & group</th>
              <th className="hidden px-3 py-2.5 font-semibold lg:table-cell">Events</th><th className="px-3 py-2.5 font-semibold max-sm:hidden">Status</th><th className="px-3 py-2.5 text-right font-semibold">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((g) => {
                const st = statusOf(g);
                const evText = g.eventIds === null ? 'All public' : g.eventIds.length === 0 ? 'None' : g.eventIds.length <= 2 ? g.eventIds.map((id) => names.get(id) ?? 'Event').join(', ') : `${g.eventIds.length} chosen`;
                return (
                  <tr key={g.id}>
                    <td className="px-3 py-3"><div className="font-semibold">{g.name}{g.lang === 'gu' ? <Badge className="ml-2 align-middle" tone="info">ગુજરાતી</Badge> : null}</div>{g.lang === 'gu' && g.nameLocal ? <div lang="gu" className="text-[13px] text-muted">{g.nameLocal}</div> : null}<div className="text-xs text-muted">{g.phone || 'No phone'} · up to {g.maxGuests}</div><div className="mt-1.5 sm:hidden"><Badge tone={st.tone}>{st.label}</Badge></div></td>
                    <td className="hidden px-3 py-3 text-muted md:table-cell"><span className="capitalize">{g.side}</span>{g.group ? ` · ${g.group}` : ''}</td>
                    <td className="hidden px-3 py-3 text-muted lg:table-cell">{evText}</td>
                    <td className="px-3 py-3 max-sm:hidden"><Badge tone={st.tone}>{st.label}</Badge></td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button size="sm" variant="secondary" icon={<MessageCircle className="size-3.5" />} onClick={() => send(g)} className="mr-1">{g.sentAt ? 'Resend' : 'Send'}<span className="sr-only"> on WhatsApp to {g.name}</span></Button>
                        <IconButton label="Copy personal link" onClick={() => copyText(inviteUrl(SITE_URL, meta.slug, g.code), 'Personal link copied')}><Copy className="size-4" /></IconButton>
                        <IconButton label="QR code" className="max-sm:hidden" onClick={() => setQr(g)}><QrCode className="size-4" /></IconButton>
                        <IconButton label="Edit" onClick={() => setEditing(g)}><Pencil className="size-4" /></IconButton>
                        <IconButton label="New link" className="max-sm:hidden" onClick={() => setRegen(g)}><RefreshCw className="size-4" /></IconButton>
                        <IconButton label="Delete" className="hover:bg-danger-soft hover:text-danger" onClick={() => setDel(g)}><Trash2 className="size-4" /></IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing ? <GuestDialog key={editing === 'new' ? 'new' : editing.id} open onClose={() => setEditing(null)} guest={editing === 'new' ? null : editing} invitationId={meta.id} /> : null}
      {importing ? <ImportDialog open onClose={() => setImporting(false)} invitationId={meta.id} /> : null}
      {templ ? <TemplateDialog open onClose={() => setTempl(false)} invId={meta.id} sample={{ en: guests.find((g) => g.lang === 'en')?.name ?? 'Sharma Family', gu: greetName(guests.find((g) => g.lang === 'gu') ?? ({ name: 'શર્મા પરિવાર', lang: 'gu', nameLocal: 'શર્મા પરિવાર' } as Guest)) }} /> : null}
      <QrDialog open={Boolean(qr)} onClose={() => setQr(null)} url={qr ? inviteUrl(SITE_URL, meta.slug, qr.code) : ''} title={qr ? `Link for ${qr.name}` : ''} fileName={`invite-${qr?.code ?? 'guest'}`} />
      <ConfirmDialog open={Boolean(regen)} onClose={() => setRegen(null)} title="Create a new link?" confirmLabel="Create new link" destructive={false} onConfirm={() => regen && regenerate.mutateAsync(regen)}>
        <p>{regen?.name}’s current link will stop working. Use this if the link was shared with the wrong person. You’ll need to send the new link.</p>
      </ConfirmDialog>
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} title={`Remove ${del?.name ?? 'guest'}?`} confirmLabel="Remove guest" onConfirm={() => del && remove.mutateAsync(del)}>
        <p>Their personal link stops working and any reply they gave is deleted.</p>
      </ConfirmDialog>
    </>
  );
}

export type { GuestInput };
