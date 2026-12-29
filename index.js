import { createLibraryTools } from './context.js'
import { registerGamedevSkills } from './gamedev-skills.js'
export const inject = ['tools']
export function apply(ctx) {
  for (const tool of createLibraryTools()) ctx.tools.register(tool)
  // When the skills service exists, expose the bundled 82 game-dev skills (+ router) to the
  // session skill catalog, so the model can load them with the native `skill` tool while making games.
  ctx.inject(['skills'], (scope) => {
    try {
      registerGamedevSkills(scope)
    } catch (error) {
      scope.logger?.warn?.('dsh-application-blueprint-library: gamedev skills unavailable: %s', String(error))
    }
  })
}
