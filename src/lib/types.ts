import path from 'node:path'
import * as z from 'zod'

export const AppEnv = z.object({
  dataPath: z.string().default(process.cwd),
  pluginsPath: z.string().default(() => path.join(process.cwd(), "plugins")),
})
export type AppEnv = z.infer<typeof AppEnv>

export const PluginManifest = z.object({
  name: z.string(),
  widgets: z.array(z.string()),
  styles: z.array(z.string()).default([]),
}).brand<"PluginManifest">()
export type PluginManifest = z.infer<typeof PluginManifest>

export const AppConfig = z.object({
  title: z.string().default("Hasty Dash"),
  dashboards: z.array(z.object({
    username: z.string(),
    enable: z.boolean(),
  })).default([]),
  plugins: z.array(z.object({
    name: z.string(),
    enable: z.boolean(),
  })).default([]),
})
export type AppConfig = z.infer<typeof AppConfig>

export const DashboardConfig = z.object({
  pages: z.array(z.object({
    title: z.string(),
    containers: z.array(z.object({
      placement: z.enum(["horizontal", "vertical"]),
      widgets: z.array(z.object({
        pluginName: z.string(),
        widgetName: z.string(),
        data: z.looseObject({}).optional(),
      })).default([]),
    })).default([])
  })),
})
export type DashboardConfig = z.infer<typeof DashboardConfig>
