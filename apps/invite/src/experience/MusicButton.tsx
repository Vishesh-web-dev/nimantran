import { useEffect, useState } from 'react';
import { music, type MusicState } from '../engine/audio';
import { useExperience } from './context';

export function MusicButton({ visible }: { visible: boolean }) {
  const { t } = useExperience();
  const [state, setState] = useState<MusicState>(music.state);
  const [hint, setHint] = useState(false);

  useEffect(() => music.subscribe(setState), []);

  // Show the track name briefly the first time music starts.
  useEffect(() => {
    if (!state.playing) return;
    setHint(true);
    const t = window.setTimeout(() => setHint(false), 4200);
    return () => window.clearTimeout(t);
  }, [state.playing]);

  if (!state.available || !visible) return null;
  return (
    <button
      type="button"
      className="music-btn"
      data-on={state.playing}
      data-hint={hint}
      onClick={() => music.toggle()}
      aria-label={state.playing ? t('Pause music') : t('Play music')}
      aria-pressed={state.playing}
    >
      <span className="music-bars" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="music-label">{state.playing ? state.title || t('Now playing') : t('Music paused')}</span>
    </button>
  );
}
