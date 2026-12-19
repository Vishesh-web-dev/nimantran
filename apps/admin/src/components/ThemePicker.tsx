import { THEME_LIST, type ThemeId } from '@nimantran/shared';
import { ThemeCard } from './ThemeCard';

export function ThemePicker({ value, onChange }: { value: ThemeId; onChange: (t: ThemeId) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {THEME_LIST.map((t) => (
        <ThemeCard key={t.id} theme={t} selected={value === t.id} onSelect={() => onChange(t.id)} />
      ))}
    </div>
  );
}
