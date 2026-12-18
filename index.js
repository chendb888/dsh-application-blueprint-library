import { createLibraryTools } from './context.js'
export const inject = ['tools']
export function apply(ctx) { for (const tool of createLibraryTools()) ctx.tools.register(tool) }
