/**
 * Bundled game-development skill library — awesome-gamedev-agent-skills (Apache-2.0).
 *
 * The upstream snapshot lives in ./gamedev-skills: 82 SKILL.md folders (12 engines, disciplines,
 * genres, workflows) plus the master `router` skill. `registerGamedevSkills` registers ONE DSH
 * skill provider, so the skills appear in each session's skill catalog (a `<available_skills>`
 * system reminder) and the model loads any of them with the native `skill` tool when it makes a
 * game or works on a game task.
 *
 * Upstream: https://github.com/gamedev-skills/awesome-gamedev-agent-skills
 * Snapshot: commit 07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1 (release 3.1.0) — see gamedev-skills/LICENSE, NOTICE.
 */
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'gamedev-skills')
const PROVIDER = 'dsh-application-blueprint-library'
const GAMEDEV_PROVIDER = `${PROVIDER}:gamedev`
const RANK = 600 // packaged/bundled skill rank (no name collides with other providers' skills)

const ROUTER_NOTE = [
  '',
  '',
  '## DSH 说明',
  '',
  '在 DeepSeek Harness 中，上面的 82 个技能和本 router 已注册为当前会话的可用技能（skill catalog）。',
  '使用原生 `skill` 工具，按上方清单里的准确名称加载对应技能（例如 `godot-gdscript`、`game-loop`、`platformer`）。',
  '加载后的 Base directory 是随插件附带的本地目录，references / scripts / assets 可直接读取或运行。',
  '不要一次加载全部技能；按当前任务挑 1–3 个相关的即可。',
].join('\n')

/** Drop the YAML frontmatter, keep the Markdown body as the model-facing skill instructions. */
function stripFrontmatter(raw) {
  const match = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/.exec(raw)
  return (match ? raw.slice(match[0].length) : raw).trim()
}

/** Create the DSH skill provider that serves the bundled snapshot (82 skills + router). */
export function createGamedevSkillProvider() {
  const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8'))
  const entries = catalog.skills.map(entry => ({
    ...entry,
    directory: join(ROOT, ...entry.path.split('/')),
  }))
  const candidates = entries.map(entry => ({
    name: entry.name,
    description: entry.description,
    invocation: { modelInvocable: true, userInvocable: true },
    provider: GAMEDEV_PROVIDER,
    source: 'bundled',
    rank: RANK,
    resourceBase: { kind: 'directory', path: entry.directory },
    locator: entry,
  }))
  const content = new Map()
  async function readContent(entry) {
    let pending = content.get(entry.name)
    if (pending === undefined) {
      pending = readFile(join(entry.directory, 'SKILL.md'), 'utf8').then(raw => {
        const body = stripFrontmatter(raw)
        return entry.name === 'router' ? body + ROUTER_NOTE : body
      })
      pending.catch(() => { if (content.get(entry.name) === pending) content.delete(entry.name) })
      content.set(entry.name, pending)
    }
    return pending
  }
  return {
    name: GAMEDEV_PROVIDER,
    async list() {
      return candidates
    },
    async get(candidate) {
      const { rank: _rank, locator, ...summary } = candidate
      return { ...summary, content: await readContent(locator) }
    },
  }
}

/**
 * Register the game-dev skill provider on a context whose `skills` service is available.
 * Called from index.js under `ctx.inject(['skills'], ...)` so profiles without the skills
 * service still load the blueprint library tools.
 * @param ctx - scoped Cordis context carrying `skills`.
 */
export function registerGamedevSkills(ctx) {
  const skills = ctx.get?.('skills') ?? ctx.skills
  if (!skills) return undefined
  return skills.registerProvider(() => createGamedevSkillProvider())
}
