import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Monitor, Smartphone } from 'lucide-react';
import { SITE_URL } from '../lib/config';
import { cn } from '../lib/utils';
import { useEditor } from '../editor/EditorContext';
import { Button } from './ui/Button';

export function PreviewPane() {
  const { openFullPreview, previewLang, setPreviewLang, draft } = useEditor();
  const shownLang = previewLang ?? draft.i18n.defaultLang;
  const [mode, setMode] = useState<'phone' | 'desktop'>('phone');
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  const W = mode === 'phone' ? 390 : 1100;
  const H = mode === 'phone' ? 780 : 700;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const s = Math.min((el.clientWidth - 8) / W, (el.clientHeight - 8) / H, 1);
      setScale(Math.max(s, 0.2));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-full bg-ink/6 p-0.5" role="group" aria-label="Preview size">
          {([['phone', Smartphone, 'Phone'], ['desktop', Monitor, 'Desktop']] as const).map(([m, Icon, label]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors',
                mode === m ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink',
              )}
            >
              <Icon className="size-3.5" aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className="flex rounded-full bg-ink/6 p-0.5" role="group" aria-label="Preview language">
          {([['en', 'English'], ['gu', 'ગુજરાતી']] as const).map(([l, label]) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={shownLang === l}
              onClick={() => setPreviewLang(l === draft.i18n.defaultLang ? null : l)}
              className={cn(
                'rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors',
                shownLang === l ? 'bg-surface shadow-sm' : 'text-muted hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <Button size="sm" variant="ghost" icon={<ExternalLink className="size-3.5" />} onClick={openFullPreview}>
          Open full size
        </Button>
      </div>
      <div ref={box} className="relative min-h-0 flex-1">
        <div
          className="absolute left-1/2 top-0 origin-top"
          style={{ width: W, height: H, transform: `translateX(-50%) scale(${scale})` }}
        >
          <div
            className={cn(
              'size-full overflow-hidden bg-ink shadow-float',
              mode === 'phone' ? 'rounded-[44px] border-[10px] border-ink' : 'rounded-xl border-[6px] border-ink',
            )}
          >
            <iframe
              title="Live preview of your invitation"
              src={`${SITE_URL}/preview`}
              className="size-full border-0 bg-white"
              allow="autoplay"
            />
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted">Updates as you type. Music and the opening animation are skipped here.</p>
    </div>
  );
}
