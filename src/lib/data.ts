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
  const dashboards = new Map()
  for (const dashboardConfig of appConfig.dashboards) {
    if (dashboardConfig.enable) {
      dashboards.set(
        dashboardConfig.username,
        await loadDashboardConfig(
          appEnv.dataPath,
          dashboardConfig.username,
        ),
      )
      console.log(`loaded dashboard for '${dashboardConfig.username}'`);
    }
  }
  const authConfig = await loadAuthConfig(appEnv.dataPath)
  const plugins = new Map()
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
  appData = {
    appEnv,
    appConfig,
    authConfig,
    dashboards,
    plugins,
  }
}
