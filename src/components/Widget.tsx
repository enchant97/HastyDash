import { appData } from '@/lib/data'
import { LoadedPlugin } from '@/lib/plugin'
import { raw } from 'hono/html'
import type { FC } from 'hono/jsx'

const WidgetInner: FC<{ plugin: LoadedPlugin, widgetName: string, data?: object }> = async (props) => {
  const widgetEngine = props.plugin.getWidgetEngine()
  const widget = await widgetEngine.renderFileSync(props.widgetName, { data: props.data ?? {}, })
  return raw(widget)
}

const Widget: FC<{ pluginName: string, widgetName: string, data?: object }> = (props) => {
  const plugin = appData.plugins.get(props.pluginName)
  if (!plugin) {
    console.error(`plugin '${props.pluginName}' not loaded`)
    return null
  }
  if (!plugin.getWidgetNames().includes(props.widgetName)) {
    console.error(`widget '${props.widgetName}' in plugin '${props.widgetName}' could not be found`)
    return null
  }
  return (
    <div
      data-plugin={props.pluginName}
      data-widget={props.widgetName}
    >
      <WidgetInner
        plugin={plugin}
        widgetName={props.widgetName}
        data={props.data}
      />
    </div>
  )
}

export default Widget
