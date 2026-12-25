import path from 'node:path'
import { PluginManifest } from './types'
import { Liquid } from 'liquidjs'

export class LoadedPlugin {
  private rootPath: string
  private manifest: PluginManifest

  constructor(rootPath: string, manifest: PluginManifest) {
    if (!path.isAbsolute(rootPath)) {
      throw new Error("rootPath must be absolute")
    }
    this.rootPath = rootPath
    this.manifest = manifest
  }

  createWidgetTemplateEngine() {
    const templateRoot = path.join(this.rootPath, "widgets")
    return new Liquid({
      cache: true,
      root: templateRoot,
      partials: path.join(templateRoot, "_partials"),
      layouts: path.join(templateRoot, "_layouts"),
      extname: ".liquid",
    })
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
}

export class PluginLoader {
  private rootPath: string

  constructor(rootPath: string) {
    if (!path.isAbsolute(rootPath)) {
      throw new Error("rootPath must be absolute")
    }
    this.rootPath = rootPath
  }

  async loadPlugin(name: string) {
    const pluginPath = path.join(this.rootPath, name)
    const manifestFile = Bun.file(path.join(pluginPath, "manifest.toml"))
    if (!await manifestFile.exists()) {
      throw new Error(`plugin manifest does not exist for '${name}'`)
    }
    const manifestData = Bun.TOML.parse(await manifestFile.text())
    const manifest = PluginManifest.parse(manifestData)
    return new LoadedPlugin(pluginPath, manifest)
  }
}
