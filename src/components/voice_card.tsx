import { TONE_LABELS, type Length, type Tone, type Voice } from '../data/voices'

export function VoiceCard({ voice, onChange }: { voice: Voice; onChange: (patch: Partial<Voice>) => void }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <p className="text-sm text-muted sm:col-span-2">{voice.activity}</p>
      <div>
        <label htmlFor="v-tone" className="label">Ton</label>
        <select id="v-tone" className="field" value={voice.tone} onChange={(e) => onChange({ tone: e.target.value as Tone })}>
          {(Object.keys(TONE_LABELS) as Tone[]).map((t) => <option key={t} value={t}>{TONE_LABELS[t]}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="v-length" className="label">Longueur</label>
        <select id="v-length" className="field" value={voice.length} onChange={(e) => onChange({ length: e.target.value as Length })}>
          <option value="court">Court</option>
          <option value="moyen">Moyen</option>
          <option value="long">Long</option>
        </select>
      </div>
      <div>
        <label htmlFor="v-prefer" className="label">Mots à privilégier</label>
        <textarea id="v-prefer" className="field min-h-24" value={voice.prefer} onChange={(e) => onChange({ prefer: e.target.value })} />
      </div>
      <div>
        <label htmlFor="v-ban" className="label">Mots bannis (mot &gt; remplacement)</label>
        <textarea id="v-ban" className="field min-h-24" value={voice.ban} onChange={(e) => onChange({ ban: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-cta" className="label">Appel à l’action</label>
        <input id="v-cta" className="field" value={voice.cta} onChange={(e) => onChange({ cta: e.target.value })} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" className="size-4 accent-[#1c1d1b]" checked={voice.emojis} onChange={(e) => onChange({ emojis: e.target.checked })} />
        Émojis autorisés
      </label>
    </div>
  )
}
