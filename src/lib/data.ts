import { loadAppConfig, loadAppEnv, loadDashboardConfig, loadPlugin } from "./helpers";
import { LoadedPlugin } from "./plugin";
import { AppConfig, AppEnv, DashboardConfig } from "./types";

export var appData: AppData

export interface AppData {
  appEnv: AppEnv,
  appConfig: AppConfig,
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
    dashboards,
    plugins,
  }
}
