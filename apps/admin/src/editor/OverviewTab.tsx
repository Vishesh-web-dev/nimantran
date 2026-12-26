import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inviteUrl, whatsappMessage } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { formatRelative, num } from '../lib/utils';
import { useEditor } from './EditorContext';
import { useMessageTemplate } from './useMessageTemplate';
import { LinkCard } from '../components/LinkCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/Section';

function Tile({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div className="rounded-panel bg-surface px-5 py-4 ring-1 ring-inset ring-line">
      <div className="font-display text-4xl leading-none tabular-nums">{value}</div>
      <div className="mt-2 text-sm font-semibold">{label}</div>
      {sub ? <div className="text-xs text-muted">{sub}</div> : null}
    </div>
  );
}

function Chart({ data }: { data: Array<{ day: string; views: number; rsvps: number }> }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.views, d.rsvps)));
  const W = 720, H = 180, pad = 22;
  const bw = (W - pad * 2) / Math.max(data.length, 1);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Views and RSVPs over the last 30 days">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad} x2={W - pad} y1={y(max * t)} y2={y(max * t)} stroke="#e3e0d8" strokeDasharray={t ? '3 4' : undefined} />
            <text x={pad - 4} y={y(max * t) + 4} textAnchor="end" fontSize="10" fill="#6d6a63">{Math.round(max * t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad + i * bw;
          return (
            <g key={d.day}>
              <title>{`${d.day}: ${d.views} views, ${d.rsvps} replies`}</title>
              <rect x={x + bw * 0.12} width={bw * 0.5} y={y(d.views)} height={Math.max(0, H - pad - y(d.views))} rx="2" fill="#e3920b" />
              <rect x={x + bw * 0.55} width={bw * 0.3} y={y(d.rsvps)} height={Math.max(0, H - pad - y(d.rsvps))} rx="2" fill="#2f7d4f" />
            </g>
          );
        })}
        {data.length > 0 ? (
          <>
            <text x={pad} y={H - 5} fontSize="10" fill="#6d6a63">{data[0]!.day.slice(5)}</text>
            <text x={W - pad} y={H - 5} fontSize="10" textAnchor="end" fill="#6d6a63">{data[data.length - 1]!.day.slice(5)}</text>
          </>
        ) : null}
      </svg>
      <div className="mt-1 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-accent" /> Views</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-success" /> Replies</span>
      </div>
    </div>
  );
}

export function OverviewTab() {
  const { meta, draft } = useEditor();
  const q = useQuery({ queryKey: ['stats', meta.id], queryFn: () => api.stats(meta.id), staleTime: 0 });
  const lang = draft.i18n.defaultLang;
  const [template] = useMessageTemplate(meta.id, lang);
  const link = inviteUrl(SITE_URL, meta.slug);
  const message = useMemo(() => whatsappMessage(draft, { guestName: lang === 'gu' ? 'સૌ સ્વજનો' : 'everyone', link, template, lang }), [draft, link, template, lang]);
  const s = q.data;
  return (
    <>
      <PageHeader title="Overview" description="How your invitation is doing. Numbers update when guests open it or reply." />
      <LinkCard url={link} message={message} published={meta.status === 'published'} />
      {meta.status !== 'published' ? (
        <p className="mt-3 text-sm text-muted">Guests can’t open the link until you publish. Use the Publish button at the top when you’re ready.</p>
      ) : null}
      <div className="mt-8">
        {q.isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-panel bg-line/60" />)}</div>
        ) : q.isError || !s ? (
          <EmptyState title="Couldn’t load the numbers" action={<Button onClick={() => void q.refetch()}>Try again</Button>}>{errorMessage(q.error)}</EmptyState>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Tile value={num(s.views)} label="Views" sub={`${num(s.uniqueVisitors)} unique visitors`} />
              <Tile value={`${num(s.guests.opened)} / ${num(s.guests.total)}`} label="Personal invites opened" sub={`${num(s.guests.sent)} sent`} />
              <Tile value={num(s.rsvp.yes)} label="Said yes" sub={`${num(s.rsvp.no)} no · ${num(s.rsvp.maybe)} maybe`} />
              <Tile value={num(s.rsvp.headcount)} label="People expected" sub={`${num(s.guests.responded)} guests replied`} />
            </div>
            <section>
              <h2 className="mb-3 font-display text-2xl">Last 30 days</h2>
              <div className="rounded-panel bg-surface p-4 ring-1 ring-inset ring-line"><Chart data={s.daily} /></div>
            </section>
            <div className="grid gap-10 lg:grid-cols-2">
              <section>
                <h2 className="mb-3 font-display text-2xl">Headcount by event</h2>
                {s.events.length === 0 ? <p className="text-sm text-muted">Add events to see who is coming to each.</p> : (
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-line text-left text-xs text-muted"><th className="py-2 font-semibold">Event</th><th className="py-2 text-right font-semibold">Yes</th><th className="py-2 text-right font-semibold">No</th><th className="py-2 text-right font-semibold">People</th></tr></thead>
                    <tbody className="divide-y divide-line">
                      {s.events.map((e) => (
                        <tr key={e.eventId}><td className="py-2.5 font-medium">{e.name}</td><td className="py-2.5 text-right tabular-nums">{e.attending}</td><td className="py-2.5 text-right tabular-nums">{e.declined}</td><td className="py-2.5 text-right font-semibold tabular-nums">{e.headcount}</td></tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
              <section>
                <h2 className="mb-3 font-display text-2xl">Recent activity</h2>
                {s.recent.length === 0 ? <p className="text-sm text-muted">Nothing yet. Share your link and replies will appear here.</p> : (
                  <ul className="divide-y divide-line">
                    {s.recent.map((r, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                        <span><span className="font-semibold">{r.name}</span> <span className="text-muted">{r.type === 'rsvp' ? 'replied' : r.type === 'wish' ? 'left a wish' : 'opened the invitation'}{r.detail ? ` — ${r.detail}` : ''}</span></span>
                        <time className="shrink-0 text-xs text-muted" dateTime={r.at}>{formatRelative(r.at)}</time>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
