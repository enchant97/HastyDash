import * as z from 'zod'

export const PluginManifest = z.object({
  name: z.string(),
  widgets: z.array(z.string()),
}).brand<"PluginManifest">()
export type PluginManifest = z.infer<typeof PluginManifest>

export const AppConfig = z.object({
  title: z.string(),
  plugins: z.array(z.object({
    name: z.string(),
    enable: z.boolean(),
  })),
})
export type AppConfig = z.infer<typeof AppConfig>

export const DashboardConfig = z.object({
  pages: z.array(z.object({
    title: z.string(),
    container: z.object({
      placement: z.enum(["horizontal", "vertical"]),
      widgets: z.array(z.object({
        name: z.string(),
        data: z.looseObject({}),
      })),
    })
  })),
})
export type DashboardConfig = z.infer<typeof DashboardConfig>
