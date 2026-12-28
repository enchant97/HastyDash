import path from 'node:path'
import { PluginManifest } from './types'
import { Liquid } from 'liquidjs'
import z from 'zod'

function createWidgetTemplateEngine(rootPath: string) {
  const templateRoot = path.join(rootPath, "widgets")
  return new Liquid({
    cache: true,
    root: templateRoot,
    partials: path.join(templateRoot, "_partials"),
    layouts: path.join(templateRoot, "_layouts"),
    extname: ".liquid",
  })
}

export class LoadedPlugin {
  private rootPath: string
  private manifest: PluginManifest
  private widgetEngine: Liquid
  private widgetSchemas: Map<string, z.ZodType>

  constructor(
    rootPath: string,
    manifest: PluginManifest,
    widgetSchemas: Map<string, z.ZodType>,
  ) {
    if (!path.isAbsolute(rootPath)) {
      throw new Error("rootPath must be absolute")
    }
    this.rootPath = rootPath
    this.manifest = manifest
    this.widgetEngine = createWidgetTemplateEngine(rootPath)
    this.widgetSchemas = widgetSchemas
  }

  getRootPath() {
    return this.rootPath
  }

  getPluginName() {
    return this.manifest.name
  }

  getWidgetNames() {
    return Array.from(this.manifest.widgets)
  }

  getWidgetEngine() {
    return this.widgetEngine
  }

  getWidgetSchema(widgetName: string) {
    return this.widgetSchemas.get(widgetName)
  }

  getStyles() {
    return Array.from(this.manifest.styles)
  }
}
