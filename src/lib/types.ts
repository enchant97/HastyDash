import path from 'node:path'
import z from 'zod'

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

export const Username = z.string()
export const UserId = z.hex().min(8)

export const AppConfig = z.object({
  title: z.string().default("Hasty Dash"),
  publicUrl: z.url(),
  users: z.record(Username.refine((v) => v !== "public", {
    error: "cannot create user with public username",
  }),
    z.object({
      id: UserId,
      enable: z.boolean().default(false),
    })).transform((users) => new Map(
      Object.entries(users),
    )).superRefine((users, ctx) => {
      // ensure ids are unique
      const seen = new Map<z.infer<typeof UserId>, z.infer<typeof Username>>();
      for (const [username, { id }] of users) {
        const other = seen.get(id);
        if (other !== undefined) {
          ctx.addIssue({
            code: "custom",
            message: `user id ${id} is already used by "${other}"`,
            path: [username, "id"],
          });
        } else {
          seen.set(id, username);
        }
      }
    }).default(new Map()),
  dashboards: z.array(z.object({
    username: Username,
    enable: z.boolean(),
  })).default([]),
  plugins: z.array(z.object({
    name: z.string(),
    enable: z.boolean(),
  })).default([]),
})
export type AppConfig = z.infer<typeof AppConfig>

export const AuthConfig = z.object({
  sessionSecret: z.hex().min(32).optional(),
  sessionDuration: z.number().min(0).default(60 * 60 * 24 * 7),
  requireSession: z.boolean().default(false),
  usernamePasswordAuth: z.record(Username, z.string()).transform((users) => new Map(
    Object.entries(users)
  )).default(new Map()),
}).refine((v) => !(!v.sessionSecret && (
  v.requireSession ||
  v.usernamePasswordAuth.size !== 0
)), {
  error: "sessionSecret needs to be set to use authentication features",
})
export type AuthConfig = z.infer<typeof AuthConfig>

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
