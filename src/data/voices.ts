export type Tone = 'enthousiaste' | 'sobre' | 'pedagogique'
export type Length = 'court' | 'moyen' | 'long'

export interface Voice {
  id: string
  name: string
  activity: string
  tone: Tone
  /** Words the client likes: sentences containing them are picked first. */
  prefer: string
  /** One rule per line: "banned word > replacement". */
  ban: string
  emojis: boolean
  length: Length
  cta: string
}

export const TONE_LABELS: Record<Tone, string> = {
  enthousiaste: 'Enthousiaste, orienté terrain',
  sobre: 'Sobre et précis',
  pedagogique: 'Pédagogique et chaleureux',
}

// Three invented clients of a fictitious B2B agency.
export const DEFAULT_VOICES: Voice[] = [
  {
    id: 'brevalis',
    name: 'Brevalis Industrie',
    activity: 'Maintenance et efficacité énergétique des usines',
    tone: 'enthousiaste',
    prefer: 'atelier, énergie, productivité, concret',
    ban: 'révolutionnaire > moderne\ndisruptif > utile\nincroyable > notable',
    emojis: true,
    length: 'moyen',
    cta: 'Demandez un audit énergétique de votre atelier.',
  },
  {
    id: 'valorme',
    name: 'Fonderie du Val d’Orme',
    activity: 'Fonderie de pièces en fonte et aluminium',
    tone: 'sobre',
    prefer: 'savoir-faire, précision, pièces, qualité',
    ban: 'révolutionnaire > fiable\ndisruptif > robuste\nincroyable > remarquable',
    emojis: false,
    length: 'court',
    cta: 'Parlons de vos pièces : notre bureau d’études vous répond sous 48 heures.',
  },
  {
    id: 'thermocea',
    name: 'Thermocéa',
    activity: 'Pompes à chaleur industrielles',
    tone: 'pedagogique',
    prefer: 'économies, chaleur, décarbonation, retour sur investissement',
    ban: 'révolutionnaire > fiable\ndisruptif > efficace\nincroyable > notable',
    emojis: true,
    length: 'long',
    cta: 'Demandez une étude de récupération de chaleur pour votre site.',
  },
]

export const SAMPLE_ARTICLE = {
  title: 'Récupérer la chaleur perdue : le gisement oublié des usines',
  body: `Dans la plupart des sites industriels, une part importante de l'énergie consommée finit en chaleur perdue : compresseurs, fours, groupes froids et eaux de refroidissement rejettent chaque jour des mégawattheures dans l'atmosphère.

Cette chaleur fatale est pourtant récupérable. Une pompe à chaleur industrielle peut la remonter à 90 °C et l'injecter dans les procédés de lavage, de séchage ou de chauffage des bâtiments.

Les retours d'expérience montrent des économies de 20 à 40 % sur la facture de gaz, avec un retour sur investissement souvent inférieur à cinq ans grâce aux aides à la décarbonation.

Le point de départ est toujours le même : un bilan thermique du site, qui croise les sources de chaleur disponibles et les besoins réels. C'est une étude courte, mais décisive.

Certains fournisseurs présentent ces solutions comme révolutionnaires. La réalité est plus simple : une technologie éprouvée, bien dimensionnée, et un suivi rigoureux des performances dans la durée.`,
}

export const NETWORKS = ['LinkedIn', 'X', 'Facebook', 'Instagram'] as const
export type Network = (typeof NETWORKS)[number]
