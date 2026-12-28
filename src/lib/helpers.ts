import path from 'node:path'
import { AppConfig, AppEnv, AuthConfig, DashboardConfig, PluginManifest } from './types'
import { LoadedPlugin } from './plugin'
import z from 'zod'

async function createZodWidgetSchema(pluginPath: string, widgetName: string) {
  const schemaPath = path.join(pluginPath, "widgets", `${widgetName}.schema.json`)
  const schemaFile = Bun.file(schemaPath)
  if (!await schemaFile.exists()) {
    return z.looseObject({})
  }
  return z.fromJSONSchema(JSON.parse(await schemaFile.text()))
}

export function loadAppEnv() {
  return AppEnv.parse({
    dataPath: Bun.env.DATA_PATH,
    pluginsPath: Bun.env.PLUGINS_PATH,
  })
}

export async function loadAppConfig(rootPath: string) {
  if (!path.isAbsolute(rootPath)) {
    throw new Error("rootPath must be absolute")
  }
  const configFile = Bun.file(path.join(rootPath, "config.toml"))
  if (!await configFile.exists()) {
    throw new Error("app config does not exist")
  }
  const configData = Bun.TOML.parse(await configFile.text())
  const appConfig = AppConfig.parse(configData)
  return appConfig
}

export async function loadAuthConfig(rootPath: string) {
  if (!path.isAbsolute(rootPath)) {
    throw new Error("rootPath must be absolute")
  }
  const authFile = Bun.file(path.join(rootPath, "auth.toml"))
  if (!await authFile.exists()) {
    return AuthConfig.parse({})
  }
  const authData = Bun.TOML.parse(await authFile.text())
  const authConfig = AuthConfig.parse(authData)
  return authConfig
}

export async function loadDashboardConfig(rootPath: string, username: string) {
  if (!path.isAbsolute(rootPath)) {
    throw new Error("rootPath must be absolute")
  }
  const dashboardPath = path.join(rootPath, "dashboards", `${username}.toml`)
  const dashboardFile = Bun.file(dashboardPath)
  if (!await dashboardFile.exists()) {
    throw new Error(`dashboard does not exist for '${username}'`)
  }
  const dashboardData = Bun.TOML.parse(await dashboardFile.text())
  const dashboardConfig = DashboardConfig.parse(dashboardData)
  return dashboardConfig
}

export async function loadPlugin(pluginsPath: string, name: string) {
  if (!path.isAbsolute(pluginsPath)) {
    throw new Error("rootPath must be absolute")
  }
  const pluginPath = path.join(pluginsPath, name)
  const manifestFile = Bun.file(path.join(pluginPath, "manifest.toml"))
  if (!await manifestFile.exists()) {
    throw new Error(`plugin manifest does not exist for '${name}'`)
  }
  const manifestData = Bun.TOML.parse(await manifestFile.text())
  const manifest = PluginManifest.parse(manifestData)

  const widgetSchemas = new Map()
  for (const widgetName of manifest.widgets) {
    const schema = await createZodWidgetSchema(pluginPath, widgetName)
    widgetSchemas.set(widgetName, schema)
  }

  return new LoadedPlugin(pluginPath, manifest, widgetSchemas)
}
