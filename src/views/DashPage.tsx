import Widget from '@/components/Widget'
import { DashboardConfig } from '@/lib/types'
import type { FC } from 'hono/jsx'

const DashPage: FC<{
  title: string,
  pageIndex: number,
  dashboard: DashboardConfig,
}> = (props) => {
  const currentPage = props.dashboard.pages.at(props.pageIndex)!
  return (<>
    <title>{currentPage.title} - {props.title}</title>
    {props.dashboard.pages.length > 1 &&
      <nav class="box box-1 box-sm pageNav">
        <ol class="no-base">
          {props.dashboard.pages.map((page, pageIndex) => (
            <li><a class="btn" href={`/dash/${pageIndex + 1}`}>{page.title}</a></li>
          ))}
        </ol>
      </nav>
    }
    <div class="containers">
      {currentPage.containers.map((container) => (
        <div class={["box box-1 box-sm", container.placement === "horizontal" ? "container-horizontal" : "container-vertical"].join(" ")}>
          {container.widgets.map((widget) => (
            <Widget
              pluginName={widget.pluginName}
              widgetName={widget.widgetName}
              data={widget.data}
            />
          ))}
        </div>
      ))}
    </div>
  </>)
}

export default DashPage
