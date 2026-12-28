import { loadAppConfig, loadAppEnv, loadAuthConfig, loadDashboardConfig, loadPlugin } from "./helpers";
import { LoadedPlugin } from "./plugin";
import { AppConfig, AppEnv, AuthConfig, DashboardConfig } from "./types";

export var appData: AppData

export interface AppData {
  appEnv: AppEnv,
  appConfig: AppConfig,
  authConfig: AuthConfig,
  dashboards: Map<string, DashboardConfig>,
  plugins: Map<string, LoadedPlugin>,
}

export async function loadAppData() {
  const appEnv = loadAppEnv()
  const appConfig = await loadAppConfig(appEnv.dataPath)
  const plugins = new Map<string, LoadedPlugin>()
  for (const pluginConfig of appConfig.plugins) {
    if (pluginConfig.enable) {
      plugins.set(
        pluginConfig.name,
        await loadPlugin(
          appEnv.pluginsPath,
          pluginConfig.name,
        ))
      console.log(`loaded plugin '${pluginConfig.name}'`);
    }
  }
  const dashboards = new Map()
  for (const dashboardConfig of appConfig.dashboards) {
    if (dashboardConfig.enable) {
      const dashboard = await loadDashboardConfig(
        appEnv.dataPath,
        dashboardConfig.username,
      )
      // validate schemas of widget data
      for (const page of dashboard.pages) {
        for (const container of page.containers) {
          for (const widget of container.widgets) {
            const plugin = plugins.get(widget.pluginName)
            const schema = plugin?.getWidgetSchema(widget.widgetName)
            if (!schema) {
              throw new Error("widget data schema failed to load")
            }
            // TODO implement custom error message instead
            schema?.parse(widget.data ?? {})
          }
        }
      }
      dashboards.set(
        dashboardConfig.username,
        dashboard,
      )
      console.log(`loaded dashboard for '${dashboardConfig.username}'`);
    }
  }
  const authConfig = await loadAuthConfig(appEnv.dataPath)
  appData = {
    appEnv,
    appConfig,
    authConfig,
    dashboards,
    plugins,
  }
}
