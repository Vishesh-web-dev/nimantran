import { useState } from 'react';
import { Copy, ExternalLink, MessageCircle, QrCode } from 'lucide-react';
import { whatsappLink } from '@nimantran/shared';
import { copyText } from '../lib/utils';
import { Button } from './ui/Button';
import { QrDialog } from './QrDialog';

/** The general link with copy, WhatsApp share and QR code. */
export function LinkCard({
  url,
  message,
  title = 'Your general link',
  hint,
  published,
}: {
  url: string;
  message: string;
  title?: string;
  hint?: string;
  published: boolean;
}) {
  const [qr, setQr] = useState(false);
  return (
    <div className="rounded-panel bg-ink p-5 text-white">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl">{title}</h3>
          <p className="mt-1 max-w-md text-sm text-white/65">
            {hint ?? 'Anyone with this link can open the invitation and RSVP. Good for group chats and social media.'}
          </p>
        </div>
        {!published ? <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-ink">Not published yet</span> : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 basis-64 truncate rounded-control bg-white/10 px-3 py-2.5 text-[13px]">{url}</code>
        <Button size="md" variant="accent" icon={<Copy className="size-4" />} onClick={() => copyText(url, 'Link copied')}>
          Copy
        </Button>
        <a
          href={whatsappLink('', message)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-control bg-white/12 px-4 text-sm font-semibold hover:bg-white/20"
        >
          <MessageCircle className="size-4" aria-hidden /> WhatsApp
        </a>
        <Button variant="ghost" className="text-white hover:bg-white/12" icon={<QrCode className="size-4" />} onClick={() => setQr(true)}>
          QR code
        </Button>
        {published ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-control px-3 text-sm font-semibold text-white/80 hover:bg-white/12"
          >
            <ExternalLink className="size-4" aria-hidden /> Open
          </a>
        ) : null}
      </div>
      <QrDialog open={qr} onClose={() => setQr(false)} url={url} title="Scan to open the invitation" fileName="invitation-qr" />
    </div>
  );
}
