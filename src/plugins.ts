import { createPlugin, createPluginRunner } from './engine'

/**
 * App-level plugin runner. Plugins are registered here and fire as the
 * round flow progresses (onRoundStart / onDecision / onRoundEnd).
 * Hook errors are swallowed by the runner so plugins can never break the game.
 */
export const pluginRunner = createPluginRunner()

pluginRunner.register(
  createPlugin({
    name: 'console-logger',
    version: '1.0.0',
    description: 'Logs round lifecycle events to the console.',
    hooks: {
      onRoundStart: (round) => console.info(`[EchoCards] round start: ${round.decision.title}`),
      onDecision: (round, chosenOptionId) =>
        console.info(`[EchoCards] decision: ${round.decision.title} -> ${chosenOptionId}`),
      onRoundEnd: (result) =>
        console.info(
          `[EchoCards] round end: ${result.correct ? 'correct' : 'wrong'} in ${result.timeToRecallMs}ms (score ${result.score.toFixed(2)})`,
        ),
    },
  }),
)
