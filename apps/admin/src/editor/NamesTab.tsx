import { BLESSING_SYMBOLS, DEFAULT_MANTRAS, SYMBOL_LABELS, type BlessingSymbol } from '@nimantran/shared';
import { useEditor } from './EditorContext';
import { BArea, BMedia, BSelect, BText } from './bound';
import { FormSection, Grid2, PageHeader } from '../components/ui/Section';

function Person({ who, label }: { who: 'groom' | 'bride'; label: string }) {
  const p = `couple.${who}`;
  return (
    <FormSection title={label}>
      <Grid2>
        <BText path={`${p}.name`} label="First name" hint="Used in the big title." placeholder={who === 'groom' ? 'Aarav' : 'Diya'} />
        <BText path={`${p}.fullName`} label="Full name" placeholder={who === 'groom' ? 'Aarav Kapoor' : 'Diya Mittal'} />
      </Grid2>
      <BText path={`${p}.parents`} label="Parents line" hint="For example “Son of Mrs. Reena & Mr. Rajiv Kapoor”." />
      <BArea path={`${p}.about`} label="A few words about them" rows={3} />
      <BText path={`${p}.instagram`} label="Instagram" placeholder="@username" />
      <BMedia path={`${p}.photo`} label="Photo" hint="A portrait works best." />
    </FormSection>
  );
}

export function NamesTab() {
  const { draft, update } = useEditor();
  const onSymbol = (next: string) => {
    const prev = draft.blessing.symbol;
    const cur = draft.blessing.mantra.trim();
    const sym = next as BlessingSymbol;
    if (!cur || cur === (DEFAULT_MANTRAS[prev] ?? '')) update('blessing.mantra', DEFAULT_MANTRAS[sym] ?? '');
  };
  return (
    <>
      <PageHeader title="Names & families" description="Who is getting married, who is inviting, and the blessings that open the invitation." />
      <Person who="groom" label="Groom" />
      <Person who="bride" label="Bride" />
      <FormSection title="Names in the title">
        <Grid2>
          <BSelect path="couple.order" label="Whose name comes first?" options={[{ value: 'groom-first', label: 'Groom first' }, { value: 'bride-first', label: 'Bride first' }]} />
          <BText path="couple.joiner" label="Word between the names" hint="For example weds, &, or संग." maxLength={20} />
        </Grid2>
      </FormSection>
      <FormSection title="First screen" description="Shown on the invitation’s first screen.">
        <BText path="hero.kicker" label="Line above the names" placeholder="Together with their families" />
        <BText path="hero.tagline" label="Line under the names" placeholder="are getting married" />
        <BMedia path="hero.image" label="Main photo" hint="Your best photo of the two of you." wide />
        <BMedia path="hero.video" label="Background video (optional)" kind="video" wide hint="A short, silent loop plays behind the names. Keep it under 20 seconds." />
        <BMedia path="hero.artwork" label="Your own artwork (optional)" wide hint="Replaces the template’s illustrated backdrop." />
      </FormSection>
      <FormSection title="Blessing">
        <BSelect path="blessing.symbol" label="Sacred symbol" options={BLESSING_SYMBOLS.map((s) => ({ value: s, label: SYMBOL_LABELS[s] }))} onChanged={onSymbol} />
        <BText path="blessing.mantra" label="Mantra or verse" hint="Filled in for you when you pick a symbol. Edit it freely." />
        <BText path="blessing.lead" label="Line before the elders’ names" placeholder="With the heavenly blessings of" />
        <BArea path="blessing.elders" label="Grandparents and elders" rows={3} hint="One name or couple per line." />
      </FormSection>
      <FormSection title="Invitation wording">
        <BText path="invite.hosts" label="Who is inviting" placeholder="Mrs. Reena & Mr. Rajiv Kapoor" />
        <BArea path="invite.line" label="Invitation line" rows={2} placeholder="request the pleasure of your company at the wedding of their son" />
        <BArea path="invite.closing" label="Closing line" rows={2} />
      </FormSection>
      <FormSection title="Families">
        <BText path="families.title" label="Section title" placeholder="Our families" />
        <Grid2>
          <div className="space-y-4">
            <BText path="families.groom.title" label="Groom’s family title" placeholder="The Kapoor family" />
            <BArea path="families.groom.members" label="Groom’s family members" rows={5} hint="One per line." />
          </div>
          <div className="space-y-4">
            <BText path="families.bride.title" label="Bride’s family title" placeholder="The Mittal family" />
            <BArea path="families.bride.members" label="Bride’s family members" rows={5} hint="One per line." />
          </div>
        </Grid2>
      </FormSection>
    </>
  );
}
