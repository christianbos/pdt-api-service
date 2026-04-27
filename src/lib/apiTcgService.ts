const API_TCG_BASE = 'https://apitcg.com/api'

// Map internal TCG identifiers to API TCG identifiers
const TCG_MAP: Record<string, string> = {
  pokemon: 'pokemon',
  onepiece: 'one-piece',
  magic: 'magic',
  dragonball: 'dragon-ball-fusion',
  digimon: 'digimon',
  gundam: 'gundam',
  starwars: 'star-wars',
  riftbound: 'riftbound',
}

export const SUPPORTED_TCGS = Object.keys(TCG_MAP)

export interface TcgCardResult {
  id: string
  code?: string
  name: string
  rarity?: string
  type?: string
  images?: {
    small?: string
    large?: string
  }
  set?: string
  year?: string
  number?: string
  artist?: string
  // Pokemon specific
  hp?: string
  // Generic
  cost?: number | string
  power?: number | string
  color?: string
  ability?: string
}

interface ApiTcgResponse {
  data: any[]
  meta?: {
    total?: number
    page?: number
    limit?: number
  }
}

export class ApiTcgService {
  private static getApiKey(): string {
    const key = process.env.API_TCG_KEY
    if (!key) {
      throw new Error('API_TCG_KEY not configured')
    }
    return key
  }

  static isSupported(tcg: string): boolean {
    return tcg in TCG_MAP
  }

  static getApiTcgId(tcg: string): string | null {
    return TCG_MAP[tcg] || null
  }

  static async searchCards(tcg: string, name: string, limit: number = 20): Promise<TcgCardResult[]> {
    const apiTcg = TCG_MAP[tcg]
    if (!apiTcg) {
      return []
    }

    const url = `${API_TCG_BASE}/${apiTcg}/cards?name=${encodeURIComponent(name)}&limit=${limit}`

    const response = await fetch(url, {
      headers: {
        'x-api-key': this.getApiKey(),
      },
    })

    if (!response.ok) {
      console.error(`API TCG error: ${response.status} ${response.statusText}`)
      return []
    }

    const json: ApiTcgResponse = await response.json()

    if (!json.data || !Array.isArray(json.data)) {
      return []
    }

    return json.data.map((card: any) => this.normalizeCard(card, tcg))
  }

  static async getCard(tcg: string, id: string): Promise<TcgCardResult | null> {
    const apiTcg = TCG_MAP[tcg]
    if (!apiTcg) {
      return null
    }

    const url = `${API_TCG_BASE}/${apiTcg}/cards/${encodeURIComponent(id)}`

    const response = await fetch(url, {
      headers: {
        'x-api-key': this.getApiKey(),
      },
    })

    if (!response.ok) {
      return null
    }

    const json = await response.json()
    if (!json.data) return null

    return this.normalizeCard(json.data, tcg)
  }

  private static normalizeCard(card: any, tcg: string): TcgCardResult {
    // Extract year from set.releaseDate (e.g. "2019/04/05" → "2019")
    const releaseDate = typeof card.set === 'object' ? card.set?.releaseDate : undefined
    const year = releaseDate ? releaseDate.split('/')[0] : undefined

    return {
      id: card.id || card.code || '',
      code: card.code,
      name: card.name || '',
      rarity: card.rarity,
      type: card.type || card.cardType,
      images: card.images ? {
        small: card.images.small,
        large: card.images.large,
      } : undefined,
      set: typeof card.set === 'object' ? card.set?.name : card.set,
      year,
      number: card.number,
      artist: card.artist,
      hp: card.hp,
      cost: card.cost,
      power: card.power,
      color: card.color,
      ability: card.ability || card.effect,
    }
  }
}
