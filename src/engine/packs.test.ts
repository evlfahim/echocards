import { describe, expect, it } from 'vitest'
import { createPackRegistry, parsePack, parsePackJson } from './packs'
import { createPlugin, createPluginRunner } from './plugin'
import type { RoundPack, Round, RoundResult } from './types'

const pack: RoundPack = {
  id: 'p1',
  name: 'Pack 1',
  description: 'test',
  decisions: [
    {
      id: 'd1',
      title: 'T',
      context: 'C',
      correctOptionId: 'a',
      options: [
        { id: 'a', label: 'A', keep: true },
        { id: 'b', label: 'B', keep: false },
      ],
    },
  ],
}

describe('pack registry', () => {
  it('registers and retrieves packs', () => {
    const reg = createPackRegistry()
    reg.register(pack)
    expect(reg.get('p1')).toEqual(pack)
    expect(reg.list()).toHaveLength(1)
    expect(reg.has('p1')).toBe(true)
  })
  it('rejects invalid packs', () => {
    const reg = createPackRegistry()
    expect(() => reg.register({ ...pack, decisions: [] })).toThrow(/Invalid pack/)
  })
  it('rejects duplicate registration', () => {
    const reg = createPackRegistry()
    reg.register(pack)
    expect(() => reg.register(pack)).toThrow(/already registered/)
  })
  it('parsePack validates untrusted input', () => {
    expect(parsePack(pack)).toEqual(pack)
    expect(() => parsePack({ id: 'x' })).toThrow(/Invalid pack/)
  })
  it('parsePackJson parses and validates JSON text', () => {
    expect(parsePackJson(JSON.stringify(pack))).toEqual(pack)
    expect(() => parsePackJson('not json')).toThrow(/not valid JSON/)
  })
})

const round: Round = {
  id: 'r1',
  packId: 'p1',
  decision: pack.decisions[0],
  difficulty: 'easy',
  startedAt: 1000,
  optionIds: ['a', 'b'],
}

const result: RoundResult = {
  roundId: 'r1',
  decisionId: 'd1',
  difficulty: 'easy',
  chosenOptionId: 'a',
  correct: true,
  timeToRecallMs: 500,
  score: 0.9,
  completedAt: 1500,
}

describe('plugin system', () => {
  it('creates plugins with manifest validation', () => {
    expect(() => createPlugin({ name: '', version: '1.0.0' })).toThrow(/name/)
    expect(() => createPlugin({ name: 'x', version: '' })).toThrow(/version/)
    const p = createPlugin({ name: 'logger', version: '1.0.0' })
    expect(p.manifest.name).toBe('logger')
  })
  it('runs hooks in registration order', () => {
    const runner = createPluginRunner()
    const calls: string[] = []
    runner.register(createPlugin({ name: 'a', version: '1', hooks: { onRoundStart: () => calls.push('a') } }))
    runner.register(createPlugin({ name: 'b', version: '1', hooks: { onRoundStart: () => calls.push('b') } }))
    runner.onRoundStart(round)
    expect(calls).toEqual(['a', 'b'])
  })
  it('isolates failing hooks', () => {
    const runner = createPluginRunner()
    const calls: string[] = []
    runner.register(createPlugin({ name: 'bad', version: '1', hooks: { onRoundEnd: () => { throw new Error('boom') } } }))
    runner.register(createPlugin({ name: 'good', version: '1', hooks: { onRoundEnd: () => calls.push('good') } }))
    expect(() => runner.onRoundEnd(result)).not.toThrow()
    expect(calls).toEqual(['good'])
  })
  it('unregisters plugins', () => {
    const runner = createPluginRunner()
    runner.register(createPlugin({ name: 'a', version: '1' }))
    expect(runner.unregister('a')).toBe(true)
    expect(runner.unregister('a')).toBe(false)
    expect(runner.list()).toHaveLength(0)
  })
  it('rejects duplicate plugin names', () => {
    const runner = createPluginRunner()
    runner.register(createPlugin({ name: 'a', version: '1' }))
    expect(() => runner.register(createPlugin({ name: 'a', version: '2' }))).toThrow(/already registered/)
  })
})
