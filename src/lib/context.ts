import { getContext } from "hono/context-storage";
import { LoadedPlugin } from "./plugin";
import { AppConfig, DashboardConfig } from "./types";

export type AppContext = {
  Variables: {
    appConfig: AppConfig,
    dashboards: Map<string, DashboardConfig>,
    plugins: Map<string, LoadedPlugin>,
  }
}

export function setAppConfig(appConfig: AppConfig) {
  return getContext<AppContext>().set("appConfig", appConfig)
}

export function setDashboards(dashboards: Map<string, DashboardConfig>) {
  return getContext<AppContext>().set("dashboards", dashboards)
}

export function setPlugins(plugins: Map<string, LoadedPlugin>) {
  return getContext<AppContext>().set("plugins", plugins)
}

export function getAppConfig() {
  return getContext<AppContext>().get("appConfig")
}

export function getDashboard(username: string) {
  return getContext<AppContext>().get("dashboards").get(username)
}

export function getPlugin(name: string) {
  return getContext<AppContext>().get("plugins").get(name)
}
