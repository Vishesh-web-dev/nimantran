import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';

export function QrDialog({
  open,
  onClose,
  url,
  title,
  fileName,
}: {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
  fileName: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!open) return;
    setReady(false);
    const t = setTimeout(() => {
      if (ref.current) {
        QRCode.toCanvas(ref.current, url, { width: 280, margin: 2, color: { dark: '#1d1c1a', light: '#ffffff' } })
          .then(() => setReady(true))
          .catch(() => setReady(false));
      }
    }, 40);
    return () => clearTimeout(t);
  }, [open, url]);

  const download = async () => {
    const dataUrl = await QRCode.toDataURL(url, { width: 1024, margin: 3, color: { dark: '#1d1c1a', light: '#ffffff' } });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${fileName}.png`;
    a.click();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      description="Guests can scan this with their phone camera. Handy for printed cards."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" icon={<Download className="size-4" />} onClick={download} disabled={!ready}>
            Download PNG
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3">
        <canvas ref={ref} className="rounded-xl border border-line" width={280} height={280} />
        <p className="max-w-full break-all text-center text-xs text-muted">{url}</p>
      </div>
    </Dialog>
  );
}
