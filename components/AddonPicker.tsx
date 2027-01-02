'use client';

export const EXTRA_ADDONS = [
  { id: 'chocolates', name: 'Chocolates', icon: '🍫' },
  { id: 'teddy', name: 'Teddy bear', icon: '🧸' },
  { id: 'wrap', name: 'Custom luxury wrapping', icon: '🎀' },
] as const;

export const WRAP_STYLES = ['Burgundy Silk', 'Champagne Gold', 'Ivory Pearl', 'Blush Pink'];

export type AddonSelection = { id: string; name: string; meta?: string };

export function selectedAddons(picked: Record<string, boolean>, wrapStyle: string): AddonSelection[] {
  return EXTRA_ADDONS.filter((a) => picked[a.id]).map((a) => ({
    id: `addon-${a.id}`,
    name: a.name,
    meta: a.id === 'wrap' ? wrapStyle : 'Price to be confirmed',
  }));
}

export default function AddonPicker({
  picked, setPicked, wrapStyle, setWrapStyle, idPrefix,
}: {
  picked: Record<string, boolean>;
  setPicked: (v: Record<string, boolean>) => void;
  wrapStyle: string;
  setWrapStyle: (v: string) => void;
  idPrefix: string;
}) {
  return (
    <fieldset className="addon-picker">
      <legend>Make it extra special</legend>
      {EXTRA_ADDONS.map((a) => (
        <div key={a.id}>
          <label className="check-row" htmlFor={`${idPrefix}-${a.id}`}>
            <input id={`${idPrefix}-${a.id}`} type="checkbox" checked={!!picked[a.id]}
              onChange={(e) => setPicked({ ...picked, [a.id]: e.target.checked })} />
            <span>{a.icon} Add {a.name}</span>
          </label>
          {a.id === 'wrap' && picked.wrap && (
            <label>Wrapping style
              <select value={wrapStyle} onChange={(e) => setWrapStyle(e.target.value)}>
                {WRAP_STYLES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          )}
        </div>
      ))}
      <p className="fine">Add-on price will be confirmed with you before payment.</p>
    </fieldset>
  );
}
