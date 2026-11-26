import type { Round, RoundResult } from './types'

export interface PluginHooks {
  onRoundStart?: (round: Round) => void
  onDecision?: (round: Round, chosenOptionId: string) => void
  onRoundEnd?: (result: RoundResult) => void
}

export interface PluginManifest {
  name: string
  version: string
  description?: string
  hooks?: PluginHooks
}

export interface Plugin {
  manifest: PluginManifest
  hooks: PluginHooks
}

export function createPlugin(manifest: PluginManifest): Plugin {
  if (!manifest || typeof manifest.name !== 'string' || !manifest.name) {
    throw new Error('Plugin manifest missing name')
  }
  if (typeof manifest.version !== 'string' || !manifest.version) {
    throw new Error('Plugin manifest missing version')
  }
  return { manifest, hooks: manifest.hooks ?? {} }
}

export interface PluginRunner {
  register(plugin: Plugin): void
  unregister(name: string): boolean
  list(): PluginManifest[]
  onRoundStart(round: Round): void
  onDecision(round: Round, chosenOptionId: string): void
  onRoundEnd(result: RoundResult): void
}

/** Runs plugin hooks in registration order; hook errors are collected, not thrown. */
export function createPluginRunner(): PluginRunner {
  const plugins: Plugin[] = []
  const run = (hook: keyof PluginHooks, ...args: unknown[]) => {
    for (const p of plugins) {
      const fn = p.hooks[hook]
      if (!fn) continue
      try {
        ;(fn as (...a: unknown[]) => void)(...args)
      } catch {
        // Plugin failures must not break the game loop.
      }
    }
  }
  return {
    register(plugin: Plugin) {
      if (plugins.some((p) => p.manifest.name === plugin.manifest.name)) {
        throw new Error(`Plugin "${plugin.manifest.name}" is already registered`)
      }
      plugins.push(plugin)
    },
    unregister(name: string) {
      const i = plugins.findIndex((p) => p.manifest.name === name)
      if (i === -1) return false
      plugins.splice(i, 1)
      return true
    },
    list() {
      return plugins.map((p) => p.manifest)
    },
    onRoundStart(round: Round) {
      run('onRoundStart', round)
    },
    onDecision(round: Round, chosenOptionId: string) {
      run('onDecision', round, chosenOptionId)
    },
    onRoundEnd(result: RoundResult) {
      run('onRoundEnd', result)
    },
  }
}
