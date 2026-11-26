import type { RoundPack } from './types'
import { validatePack } from './round'

export interface PackRegistry {
  register(pack: RoundPack): void
  get(id: string): RoundPack | undefined
  list(): RoundPack[]
  has(id: string): boolean
}

/** Create an empty in-memory pack registry. */
export function createPackRegistry(): PackRegistry {
  const packs = new Map<string, RoundPack>()
  return {
    register(pack: RoundPack) {
      const errors = validatePack(pack)
      if (errors.length > 0) throw new Error(`Invalid pack "${pack?.id ?? '?'}": ${errors.join('; ')}`)
      if (packs.has(pack.id)) throw new Error(`Pack "${pack.id}" is already registered`)
      packs.set(pack.id, pack)
    },
    get(id: string) {
      return packs.get(id)
    },
    list() {
      return [...packs.values()]
    },
    has(id: string) {
      return packs.has(id)
    },
  }
}

/** Parse and validate a pack from untrusted JSON (e.g. imported file). */
export function parsePack(json: unknown): RoundPack {
  if (typeof json !== 'object' || json === null) throw new Error('Invalid pack: not an object')
  const pack = json as RoundPack
  const errors = validatePack(pack)
  if (errors.length > 0) throw new Error(`Invalid pack "${pack.id ?? '?'}": ${errors.join('; ')}`)
  return pack
}

/** Parse a JSON string into a validated pack. */
export function parsePackJson(text: string): RoundPack {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Invalid pack: not valid JSON')
  }
  return parsePack(parsed)
}
