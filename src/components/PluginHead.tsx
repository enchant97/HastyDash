import { LoadedPlugin } from '@/lib/plugin'
import type { FC } from 'hono/jsx'

const PluginHead: FC<{ plugins: LoadedPlugin[] }> = (props) => {
  return (
    <>{props.plugins.flatMap((plugin) => {
      const pluginName = plugin.getPluginName()
      return plugin.getStyles().map((style) => (
        <link
          key={`${pluginName}/${style}`}
          href={`/public/plugins/${pluginName}/${style}`}
          rel="stylesheet"
        />
      ))
    })}</>
  )
}

export default PluginHead
