import * as z from 'zod'

export const PluginManifest = z.object({
  name: z.string(),
  widgets: z.array(z.string()),
}).brand<"PluginManifest">()
export type PluginManifest = z.infer<typeof PluginManifest>
